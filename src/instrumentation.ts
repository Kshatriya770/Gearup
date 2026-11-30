import type { Instrumentation } from 'next';

/** Record route templates and error digests in Vercel logs, never headers, payloads or query strings. */
export const onRequestError: Instrumentation.onRequestError = (error, _request, context) => {
  const digest = typeof error === 'object' && error !== null && 'digest' in error ? String(error.digest).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) : undefined;
  console.error(JSON.stringify({ event: 'gearup_request_error', route: context.routePath, type: context.routeType, digest }));
};
