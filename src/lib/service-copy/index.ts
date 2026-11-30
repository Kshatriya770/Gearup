import type { PageCopyGroups } from '../page-copy';
import { aboutCopy } from './about';
import { deliveryCopy } from './delivery';
import { financeCopy } from './finance';
import { insuranceCopy } from './insurance';
import { partExchangeCopy } from './part-exchange';
import { sellYourBikeCopy } from './sell-your-bike';
import { warrantyCopy } from './warranty';
import { workshopCopy } from './workshop';

export const serviceCopy = {
  about: aboutCopy,
  delivery: deliveryCopy,
  finance: financeCopy,
  insurance: insuranceCopy,
  'part-exchange': partExchangeCopy,
  'sell-your-bike': sellYourBikeCopy,
  warranty: warrantyCopy,
  workshop: workshopCopy,
} satisfies Record<string, PageCopyGroups>;
