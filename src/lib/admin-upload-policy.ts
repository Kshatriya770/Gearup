import { DEFAULT_VIDEO_BYTES, MAX_VIDEO_BYTES } from './media-guide';

const imageTypes: Record<string, string> = { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };
const videoTypes: Record<string, string> = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };

export const mediaBuckets = {
  images: { name: 'gearup-media-images', types: [...new Set(Object.values(imageTypes))], maxBytes: 8 * 1024 * 1024 },
  videos: { name: 'gearup-media-videos', types: Object.values(videoTypes), maxBytes: DEFAULT_VIDEO_BYTES },
};

export function adminUploadPolicy(pathname: string, videoMaxBytes = DEFAULT_VIDEO_BYTES) {
  if (pathname.length > 300) return null;
  const bike = /^bikes\/([a-zA-Z0-9_-]{1,128})\/(main|detail|receipt|cutout|video)\/([a-zA-Z0-9][a-zA-Z0-9._-]*)$/.exec(pathname);
  const shared = /^(?:products|promos|cms\/hero)\/([a-zA-Z0-9][a-zA-Z0-9._-]*)$/.exec(pathname);
  if (!bike && !shared) return null;
  const extension = /\.([a-z0-9]+)$/i.exec(pathname)?.[1].toLowerCase() ?? '';
  const video = bike?.[2] === 'video';
  if (video && (!Number.isSafeInteger(videoMaxBytes) || videoMaxBytes < 0)) return null;
  const types = video ? videoTypes : imageTypes;
  if (!Object.hasOwn(types, extension)) return null;
  if (bike?.[2] === 'cutout' && !['png', 'webp'].includes(extension)) return null;
  const bucket = video ? mediaBuckets.videos : mediaBuckets.images;
  return { bikeId: bike?.[1], allowedContentTypes: [types[extension]], maximumSizeInBytes: video ? Math.min(videoMaxBytes, MAX_VIDEO_BYTES) : bucket.maxBytes, bucket: bucket.name };
}

export function validUpload(path: string, type: unknown, size: unknown, videoMaxBytes = DEFAULT_VIDEO_BYTES) {
  const policy = adminUploadPolicy(path, videoMaxBytes);
  if (!policy || typeof type !== 'string' || !policy.allowedContentTypes.includes(type)) return null;
  if (typeof size !== 'number' || !Number.isSafeInteger(size) || size <= 0 || size > policy.maximumSizeInBytes) return null;
  return policy;
}

/** A public video bucket must enforce an explicit limit and permit our video formats. */
export function videoBucketLimit(bucket: { id?: unknown; public?: unknown; file_size_limit?: unknown; allowed_mime_types?: unknown }) {
  const limit = bucket.file_size_limit;
  const types = bucket.allowed_mime_types;
  if (bucket.id !== mediaBuckets.videos.name || bucket.public !== true ||
    typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit <= 0 ||
    !Array.isArray(types) || types.length !== mediaBuckets.videos.types.length ||
    !mediaBuckets.videos.types.every((type) => types.includes(type))) return 0;
  return Math.min(limit, MAX_VIDEO_BYTES);
}
