import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const g = globalThis as unknown as Record<string, unknown>;
if (!g.window) {
  g.window = g;
}
if (!g.document) {
  g.document = {
    createElement: () => ({
      getContext: () => ({
        measureText: () => ({ width: 10 }),
        font: '',
      }),
    }),
  };
}

const {
  CANVAS_SIZE_PRESETS,
  TEMPLATE_LIBRARY,
  defaultBackground,
  createBlankArtboard,
} = await import('../templates');

describe('DESIGNSPHERE templates and artboard presets', () => {
  it('provides canvas size presets and template library', () => {
    assert.ok(CANVAS_SIZE_PRESETS.length > 0);
    assert.ok(TEMPLATE_LIBRARY.length > 0);
  });

  it('creates default backgrounds and blank artboards', () => {
    const bg = defaultBackground('#123456');
    assert.equal(bg.type, 'solid');
    assert.equal(bg.color, '#123456');

    const artboard = createBlankArtboard('Hero Frame', 1920, 1080);
    assert.equal(artboard.name, 'Hero Frame');
    assert.equal(artboard.width, 1920);
    assert.equal(artboard.height, 1080);
  });
});
