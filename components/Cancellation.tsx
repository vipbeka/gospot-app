import type { Day, RateId } from '../data/types';
import { dateRange } from '../lib/format';
import { CANCEL_HOUR, cancelDay, hoursToCancel } from '../lib/mock-api';
import { Text } from './Text';

type Terms = { text: string; isFree: boolean };

/** What cancelling costs for this rate and arrival, in one phrase. */
export function cancellationOf(start: Day, rateId: RateId = 'breakfast'): Terms {
  if (rateId === 'roomOnly') return { text: 'Non-refundable', isFree: false };
  if (hoursToCancel(start) <= 0) return { text: 'No free cancellation for arrivals within two days', isFree: false };
  const day = cancelDay(start);
  return { text: `Free cancellation until ${dateRange(day, day)},\u00A0${CANCEL_HOUR}`, isFree: true };
}

/** The two lines of the policy: until when it is free, and what follows. */
export function CancellationPolicy({ start, rateId }: { start: Day; rateId?: RateId }) {
  const { text, isFree } = cancellationOf(start, rateId);
  return (
    <>
      <Text variant="smStrong" tone={isFree ? 'success' : 'ink'} tabular>
        {text}
      </Text>
      <Text variant="sm" tone="ink2">
        {isFree ? 'After that, the first night is charged.' : 'If you cancel, the amount paid is not refunded.'}
      </Text>
    </>
  );
}
