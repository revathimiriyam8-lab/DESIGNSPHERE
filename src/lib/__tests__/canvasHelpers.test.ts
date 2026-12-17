import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CUSTOM_SERIALIZE_PROPS } from '../../components/editor/canvasHelpers';

describe('DESIGNSPHERE canvasHelpers constants', () => {
  it('exposes custom serialization properties', () => {
    assert.deepEqual(CUSTOM_SERIALIZE_PROPS, ['id', 'name', 'locked']);
  });
});
