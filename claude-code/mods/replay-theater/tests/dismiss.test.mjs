import { test } from 'node:test';
import assert from 'node:assert/strict';
import { register } from '../hooks/replay-theater.mjs';

test('dismiss hides the hint until another edited turn while /replay stays available', async () => {
  const handlers = new Map();
  register((name, options, handler) => handlers.set(`${name}:${options?.component ?? options?.command ?? ''}`, handler ?? options));
  let invalidations = 0;
  const $ = {
    session: { cwd: async () => '/work' },
    ui: {
      invalidate: () => invalidations++,
      resolve: () => ({ Box: (x) => x, Text: (x) => x, Button: (x) => x }),
      open: async () => ({ isPlaced: true }),
    },
    clock: { sleep: async () => {} },
  };
  const next = () => 'underlying band';
  const edit = async () => {
    await handlers.get('turn.start:')($, {}, next);
    await handlers.get('tool.call:')($, { tool: 'Edit', file_path: '/work/a', old_string: 'a', new_string: 'b' }, next);
    await handlers.get('turn.complete:')($, {}, next);
  };
  const render = () => handlers.get('ui.render:AbovePrompt')($, {}, next);
  await edit();
  const dismiss = render().children.find((x) => x.key === 'dismiss-replay');
  assert.equal(dismiss.hotkey, 'd');
  dismiss.onPress();
  assert.equal(render(), 'underlying band');
  assert.match((await handlers.get('command.run:replay')($, {})).text, /1 edits/);
  handlers.get('ui.close:')($, { id: 'replay-theater' }, next);
  assert.equal(render(), 'underlying band');
  await edit();
  assert.ok(render().children.some((x) => x.key === 'dismiss-replay'));
  assert.ok(invalidations > 0);
});
