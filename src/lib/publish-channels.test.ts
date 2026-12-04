import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanPublishChannels, connectedChannels, publishChannels } from './publish-channels';

test('publish channels: the four channels Rahim asked for besides the website', () => {
  assert.deepEqual(publishChannels.map((c) => c.id), ['instagram', 'facebook', 'autotrader', 'ebay']);
});

test('publish channels: unknown and duplicate values are dropped, order is fixed', () => {
  assert.deepEqual(cleanPublishChannels(['ebay', 'facebook', 'tiktok', 'facebook', '']), ['facebook', 'ebay']);
  assert.deepEqual(cleanPublishChannels([]), []);
});

test('publish channels: nothing claims to be connected before an integration ships', () => {
  assert.equal(connectedChannels.size, 0);
});
