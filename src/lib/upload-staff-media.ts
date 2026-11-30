'use client';

export async function uploadStaffMedia(path: string, file: File, progress?: (percent: number) => void): Promise<{ url: string }> {
  progress?.(0);
  // Only the extension matters to storage. Phone filenames can contain spaces or non-Latin characters.
  const uploadPath = path.replace(/[^/]+$/, (name) => 'upload.' + (name.split('.').pop() ?? '').toLowerCase());
  const response = await fetch('/api/admin/upload', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: uploadPath, type: file.type, size: file.size }),
  });
  const ticket = await response.json().catch(() => null);
  if (!response.ok || (!ticket?.signedUrl && !ticket?.resumable) || !ticket?.url) throw new Error(ticket?.error || 'Upload could not start. Refresh the admin page and try again.');
  if (ticket.resumable) {
    const { uploadResumableVideo } = await import('./resumable-video');
    await uploadResumableVideo(ticket.resumable, file, progress);
    return { url: ticket.url };
  }
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', ticket.signedUrl);
    xhr.timeout = 10 * 60 * 1000;
    xhr.ontimeout = () => reject(new Error('Upload timed out. Check your connection and choose the file again.'));
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) progress?.(Math.round(event.loaded / event.total * 100));
    };
    xhr.onerror = () => reject(new Error('Upload interrupted. Check your connection and try again.'));
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error('Storage declined this file. Check its format and size, then try again.'));
    };
    xhr.send(file);
  });
  return { url: ticket.url };
}
