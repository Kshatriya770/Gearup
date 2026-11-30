import { Upload, DetailedError } from 'tus-js-client';
import { MIB } from './media-guide';

export type ResumableVideoTicket = {
  endpoint: string;
  signature: string;
  bucket: string;
  path: string;
};

export function uploadResumableVideo(ticket: ResumableVideoTicket, file: File, progress?: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint: ticket.endpoint,
      headers: { 'x-signature': ticket.signature },
      metadata: { bucketName: ticket.bucket, objectName: ticket.path, contentType: file.type, cacheControl: '3600' },
      chunkSize: 6 * MIB,
      retryDelays: [0, 1000, 3000, 5000, 10000],
      uploadDataDuringCreation: true,
      // Each authorization is for a fresh object. Recover interruptions within this upload only.
      storeFingerprintForResuming: false,
      onProgress: (sent, total) => progress?.(Math.round(sent * 100 / total)),
      onSuccess: () => resolve(),
      onError: (error) => {
        const status = error instanceof DetailedError ? error.originalResponse?.getStatus() : 0;
        if (status === 413) return reject(new Error('Storage declined the video size. Refresh the page to check the current limit, or paste a video link.'));
        if (status === 401 || status === 403) return reject(new Error('The upload authorization expired or was declined. Refresh the admin page and choose the video again.'));
        reject(new Error('Video upload could not finish. Check your connection and choose the video again.'));
      },
    });
    upload.start();
  });
}
