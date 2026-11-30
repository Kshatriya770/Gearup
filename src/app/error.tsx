'use client';

import Link from 'next/link';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="wrap" style={{ padding: '80px 24px', maxWidth: 720 }}>
      <h1 className="disp">We couldn’t load this page</h1>
      <p style={{ margin: '20px 0' }}>Please try again in a moment. If you were making a payment, check your account before starting another checkout.</p>
      <div className="ctas">
        <button className="btn btn-red" onClick={() => retry()}>Try again</button>
        <Link className="btn btn-ghost" href="/">Go to homepage</Link>
      </div>
    </main>
  );
}
