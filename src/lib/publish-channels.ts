/**
 * Where a bike can be published from the DMS. The website is the bike's `visible` flag;
 * the other channels are saved per bike in `publishChannels` and post automatically
 * once their account is connected (Phase 2 / separate integrations).
 */
export const publishChannels = [
  { id: 'instagram', label: 'Instagram', needs: 'your Instagram Business account' },
  { id: 'facebook', label: 'Facebook', needs: 'your Facebook Business Page' },
  { id: 'autotrader', label: 'AutoTrader', needs: 'AutoTrader listing access' },
  { id: 'ebay', label: 'eBay Motors', needs: 'your eBay seller account' },
] as const;

export type PublishChannel = (typeof publishChannels)[number]['id'];

const ids = new Set<string>(publishChannels.map((c) => c.id));

/** Keep only known channels, once each, in the list order. */
export function cleanPublishChannels(values: unknown[]): PublishChannel[] {
  const picked = new Set(values.map(String).filter((v) => ids.has(v)));
  return publishChannels.map((c) => c.id).filter((id) => picked.has(id));
}

/** Channels with a working connection. None yet: they are switched on as each integration ships. */
export const connectedChannels: ReadonlySet<PublishChannel> = new Set<PublishChannel>();
