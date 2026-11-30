import { getReviews } from '@/server/services/cms';
import { Stars } from '@/components/ui/Stars';
import type { Business } from '@/lib/cms';

export function reviewRatingWord(rating: number) {
  return rating >= 4.5 ? 'Excellent' : rating >= 4 ? 'Great' : rating >= 3 ? 'Good' : 'Average';
}

export function ServiceReviewSummary({ trustpilot }: Pick<Business, 'trustpilot'>) {
  return <div className="tpbar">
    <Stars full={Math.floor(trustpilot.rating)} half={trustpilot.rating % 1 > 0} />
    <span><b>{reviewRatingWord(trustpilot.rating)}</b> · {trustpilot.rating} out of 5 from {trustpilot.count} reviews on Trustpilot</span>
  </div>;
}

export async function ServiceReviews() {
  const [featured, ...others] = await getReviews();
  if (!featured) return null;
  function reviewCard(review: typeof featured, className: string) {
    return <article className={className} key={review.id}>
      <Stars full={review.rating} />
      <p>{review.body}</p>
      <footer><b>{review.author}</b> · {review.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {review.source}</footer>
    </article>;
  }
  return <div className="revs">
    {reviewCard(featured, 'rq')}
    <div className="rsm">{others.slice(0, 2).map(review => reviewCard(review, 'rs'))}</div>
  </div>;
}
