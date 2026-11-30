'use client';

import { uploadStaffMedia } from '@/lib/upload-staff-media';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { setBikeVideo } from '@/app/admin/(panel)/stock/bike-actions';
import { MIB, VIDEO_TYPES } from '@/lib/media-guide';

const isLink = (u: string) => /youtube\.com|youtu\.be|vimeo\.com/.test(u);

/** Walkaround video: upload a file or paste a YouTube / Vimeo link. Shown as the "Video" tile in the gallery. */
export function VideoManager({ bikeId, videoUrl, maxBytes }: { bikeId: string; videoUrl: string | null; maxBytes: number }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();

  async function onFile(file: File | undefined) {
    if (input.current) input.current.value = '';
    if (!file) return;
    setError('');
    if (!(VIDEO_TYPES as readonly string[]).includes(file.type)) return setError('Choose an MP4, MOV or WebM video.');
    if (file.size > maxBytes)
      return setError(`That video is ${Math.ceil(file.size / MIB)} MiB. The upload limit is ${Math.floor(maxBytes / MIB)} MiB. Choose a smaller video or paste a YouTube or Vimeo link.`);
    try {
      const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
      const blob = await uploadStaffMedia(`bikes/${bikeId}/video/${safe}`, file, (percentage) => setProgress(`Uploading ${percentage}%…`));
      setUploadedUrl(blob.url);
      save(blob.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed. Try again.');
    } finally {
      setProgress('');
    }
  }

  const save = (url: string | null) =>
    startTransition(async () => {
      setError('');
      try {
        const res = await setBikeVideo(bikeId, url);
        if (res && !res.ok) return setError(res.error);
        setUploadedUrl('');
        setLink('');
        setConfirm(false);
        router.refresh();
      } catch {
        setError('The video change could not be saved. Please try again.');
      }
    });

  const busy = !!progress || pending;

  return (
    <section className="adm-card adm-sec">
      <div className="adm-sec-head">
        <div>
          <h2>Walkaround video</h2>
          <p className="adm-muted">Shows as the “Video” tile at the end of the photo strip. {maxBytes ? `Upload up to ${Math.floor(maxBytes / MIB)} MiB. For larger videos, paste a YouTube or Vimeo link.` : 'File uploads are unavailable. Paste a YouTube or Vimeo link.'}</p>
        </div>
        <label className={`adm-btn adm-btn-sm ${busy || !maxBytes ? 'is-disabled' : ''}`}>
          {progress || (pending ? 'Saving…' : videoUrl ? 'Replace video' : '+ Upload video')}
          <input ref={input} type="file" accept="video/mp4,video/quicktime,video/webm" hidden disabled={busy || !maxBytes} onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
      </div>
      {error && <p className="adm-err" role="alert">{error}</p>}
      {uploadedUrl && error && (
        <button type="button" className="adm-btn adm-btn-sm" disabled={busy} onClick={() => save(uploadedUrl)}>
          Retry saving uploaded video
        </button>
      )}
      {videoUrl ? (
        <div className="adm-video">
          {isLink(videoUrl) ? (
            <a href={videoUrl} target="_blank" rel="noopener" className="adm-link">
              {videoUrl} ↗
            </a>
          ) : (
            <video src={videoUrl} controls preload="metadata" />
          )}
          {confirm ? (
            <button type="button" className="adm-btn adm-btn-sm adm-btn-red" disabled={busy} onClick={() => save(null)}>
              Confirm remove
            </button>
          ) : (
            <button type="button" className="adm-link-btn dark" onClick={() => setConfirm(true)}>
              Remove video
            </button>
          )}
        </div>
      ) : (
        <p className="adm-muted" style={{ margin: '0 0 10px' }}>
          No video yet. The Video tile is hidden on the website until one is added.
        </p>
      )}
      <form
        className="adm-inline"
        style={{ marginTop: 12 }}
        onSubmit={(e) => {
          e.preventDefault();
          if (link.trim()) save(link.trim());
        }}
      >
        <input type="text" value={link} onChange={(e) => setLink(e.target.value)} placeholder="…or paste a YouTube / Vimeo link" aria-label="Video link" />
        <button type="submit" className="adm-btn adm-btn-sm adm-btn-line" disabled={busy || !link.trim()}>
          Use link
        </button>
      </form>
    </section>
  );
}
