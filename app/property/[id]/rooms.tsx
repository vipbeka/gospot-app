import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Appear } from '../../../components/Appear';
import { partyOf } from '../../../components/BookingCard';
import { cancellationOf } from '../../../components/Cancellation';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorState } from '../../../components/ErrorState';
import { Icon } from '../../../components/Icon';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { RoomCard, RoomCardSkeleton } from '../../../components/RoomCard';
import { Screen } from '../../../components/Screen';
import { StickyBar } from '../../../components/StickyBar';
import { Text } from '../../../components/Text';
import { TextButton } from '../../../components/TextButton';
import { rateLabels } from '../../../data/bookings';
import { propertyById } from '../../../data/properties';
import { dateRange, money } from '../../../lib/format';
import { getRooms, nightsBetween, quote, useLoad } from '../../../lib/mock-api';
import { count } from '../../../lib/rtl';
import { setState, useStore } from '../../../lib/storage';
import { colors, layout, radius, space } from '../../../theme';

const changeStay = () => router.push({ pathname: '/search', params: { focus: 'dates', from: 'rooms' } });

export default function Rooms() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const property = propertyById(id);
  const stay = useStore((state) => state.stay);
  const selection = useStore((state) => state.selection);
  const { status, data, reload } = useLoad(() => getRooms(id), id);

  const { start, end, adults, children, rooms } = stay;
  if (!start || !end) return null;

  const chosen = selection?.propertyId === id ? selection : null;
  const room = data?.find((item) => item.id === chosen?.roomId);
  const nights = nightsBetween(start, end);
  const isReady = status === 'ready' && data !== null && data.length > 0;

  return (
    <Screen
      title={property?.name}
      pinned={
        <View style={styles.stay}>
          <Text variant="smStrong" tabular style={styles.fill}>
            {`${dateRange(start, end)} · ${count(adults + children, 'guest')} · ${count(rooms, 'room')}`}
          </Text>
          <TextButton label="Edit" spoken="Edit dates and guests" onPress={changeStay} />
        </View>
      }
      sticky={
        <StickyBar
          isHidden={!isReady}
          summary={
            room && chosen ? (
              <Summary key={room.id + chosen.rateId} title={`${room.shortName} · ${rateLabels[chosen.rateId]}`}>
                {cancellationOf(start, chosen.rateId).isFree ? 'Free cancellation' : null}
              </Summary>
            ) : null
          }
          start={
            room && chosen ? (
              <>
                <Text variant="caption" tone="ink3" tabular>
                  {`${count(nights, 'night')} · ${partyOf(stay)}`}
                </Text>
                <Text variant="h3" tabular accessibilityLiveRegion="polite">
                  {money(quote(room.rates[chosen.rateId], nights, rooms).subtotal)}
                </Text>
              </>
            ) : (
              <Text variant="sm" tone="ink3">
                Choose a rate to continue
              </Text>
            )
          }
          end={
            <PrimaryButton
              size="bar"
              label="Continue"
              isDisabled={!room}
              onPress={() => router.push('/checkout')}
            />
          }
        />
      }
    >
      {status === 'error' ? (
        <ErrorState onRetry={reload} />
      ) : !data ? (
        <View style={styles.list}>
          <RoomCardSkeleton />
          <RoomCardSkeleton />
          <RoomCardSkeleton />
        </View>
      ) : data.length === 0 ? (
        <EmptyState
          icon="bed-outline"
          iconLabel="Rooms"
          title="No rooms free on these dates"
          body="Try a day earlier or later. Rooms change every day."
          action="Change dates"
          onAction={changeStay}
        />
      ) : (
        <>
          <View style={styles.list}>
            {data.map((item, index) => (
              <Appear key={item.id} index={index}>
                <RoomCard
                  room={item}
                  start={start}
                  scarcity={index === 0 ? 'Last 2 rooms at this price' : undefined}
                  selected={chosen?.roomId === item.id ? chosen.rateId : null}
                  onSelect={(rateId) => setState({ selection: { propertyId: id, roomId: item.id, rateId } })}
                />
              </Appear>
            ))}
          </View>
          <View style={styles.facts}>
            <Text variant="smStrong" accessibilityRole="header">
              Good to know
            </Text>
            {property?.goodToKnow.map((fact) => (
              <View key={fact} style={styles.fact}>
                <View style={styles.bullet} />
                <Text variant="caption" tone="ink2" tabular style={styles.fill}>
                  {fact}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

function Summary({ title, children }: { title: string; children: string | null }) {
  return (
    <Appear index={0} style={styles.summary}>
      <Icon name="checkmark-circle-outline" label="Chosen rate" tone="success" />
      <View style={styles.fill}>
        <Text variant="smStrong">{title}</Text>
        {children ? (
          <Text variant="caption" tone="success">
            {children}
          </Text>
        ) : null}
      </View>
    </Appear>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  stay: {
    minHeight: layout.filterRow,
    paddingHorizontal: layout.gutter,
    backgroundColor: colors.sandDeep,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  list: { paddingTop: space.s16, paddingHorizontal: layout.gutter, gap: layout.listGap },
  facts: {
    marginTop: space.s20,
    marginHorizontal: layout.gutter,
    padding: space.s12,
    borderRadius: radius.button,
    backgroundColor: colors.sandDeep,
    gap: space.s4,
  },
  fact: { flexDirection: 'row', alignItems: 'flex-start', gap: space.s8 },
  bullet: {
    width: space.s4,
    height: space.s4,
    marginTop: space.s8,
    borderRadius: radius.chip,
    backgroundColor: colors.ink3,
  },
  summary: {
    minHeight: layout.hit,
    paddingTop: space.s8,
    paddingHorizontal: layout.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
});
