import assert from 'node:assert/strict';
import test from 'node:test';
import { mediaBuckets, validUpload, videoBucketLimit } from './admin-upload-policy';
import { DEFAULT_VIDEO_BYTES, MAX_VIDEO_BYTES, MIB } from './media-guide';

test('the verified video bucket controls the advertised and signed upload limits', () => {
  const settings = { id: mediaBuckets.videos.name, public: true, allowed_mime_types: mediaBuckets.videos.types, file_size_limit: DEFAULT_VIDEO_BYTES };
  assert.equal(videoBucketLimit(settings), DEFAULT_VIDEO_BYTES);
  assert.equal(videoBucketLimit({ ...settings, file_size_limit: MAX_VIDEO_BYTES * 2 }), MAX_VIDEO_BYTES);
  for (const override of [{ id: 'gearup-enquiries' }, { public: false }, { allowed_mime_types: null }, { allowed_mime_types: ['video/mp4'] }, { file_size_limit: null }, { file_size_limit: -10 }]) {
    assert.equal(videoBucketLimit({ ...settings, ...override }), 0);
  }
  const path = 'bikes/demo/video/walkaround.mp4';
  assert.equal(validUpload(path, 'video/mp4', MAX_VIDEO_BYTES), null);
  assert.ok(validUpload(path, 'video/mp4', MAX_VIDEO_BYTES, MAX_VIDEO_BYTES));
  assert.equal(validUpload(path, 'video/mp4', MAX_VIDEO_BYTES + 1, MAX_VIDEO_BYTES), null);
  for (const limit of [0, -1, NaN, Infinity]) assert.equal(validUpload(path, 'video/mp4', 1, limit), null);
  assert.ok(validUpload('bikes/demo/main/bike.webp', 'image/webp', 8 * MIB, MAX_VIDEO_BYTES));
  assert.equal(validUpload('bikes/demo/main/bike.webp', 'image/webp', 8 * MIB + 1, MAX_VIDEO_BYTES), null);
});
