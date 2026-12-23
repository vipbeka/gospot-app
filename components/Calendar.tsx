import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

import type { Day } from '../data/types';
import { dateLong, monthNames } from '../lib/format';
import { addDays, daysFromToday, nightsBetween, toDate, today } from '../lib/mock-api';
import { colors, layout, radius, space } from '../theme';
import { IconButton } from './IconButton';
import { Pager } from './Pager';
import { Pressable } from './Pressable';
import { Text } from './Text';

const MONTHS = 2;
const MAX_NIGHTS = 30;
const DAYS_IN_WEEK = 7;

const week = [
  { initial: 'S', name: 'Saturday' },
  { initial: 'S', name: 'Sunday' },
  { initial: 'M', name: 'Monday' },
  { initial: 'T', name: 'Tuesday' },
  { initial: 'W', name: 'Wednesday' },
  { initial: 'T', name: 'Thursday' },
  { initial: 'F', name: 'Friday' },
];

type Month = { first: Day; title: string; weeks: (Day | null)[][] };

function buildMonth(first: Day): Month {
  const date = toDate(first);
  const lead = (date.getDay() + 1) % DAYS_IN_WEEK;
  const length = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const cells: (Day | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length }, (_, index) => addDays(first, index)),
  ];
  while (cells.length % DAYS_IN_WEEK !== 0) cells.push(null);
  const weeks = Array.from({ length: cells.length / DAYS_IN_WEEK }, (_, row) =>
    cells.slice(row * DAYS_IN_WEEK, (row + 1) * DAYS_IN_WEEK),
  );
  return { first, title: `${monthNames[date.getMonth()]} ${date.getFullYear()}`, weeks };
}

function upcomingMonths(): Month[] {
  const months: Month[] = [];
  let first = `${today().slice(0, 8)}01`;
  while (months.length < MONTHS) {
    const month = buildMonth(first);
    months.push(month);
    const length = month.weeks.flat().filter(Boolean).length;
    first = addDays(first, length);
  }
  return months;
}

type Props = {
  start: Day | null;
  end: Day | null;
  onChange: (start: Day | null, end: Day | null) => void;
};

export function Calendar({ start, end, onChange }: Props) {
  const months = useMemo(upcomingMonths, []);
  const rows = Math.max(...months.map((month) => month.weeks.length));
  const [page, setPage] = useState(() => {
    const shown = months.findIndex((month) => start?.startsWith(month.first.slice(0, 7)));
    return Math.max(0, shown);
  });
  const progress = useSharedValue(page);
  const isPickingEnd = start !== null && end === null;

  const pick = (day: Day) => {
    if (!isPickingEnd || day < start) onChange(day, null);
    else if (day === start) onChange(null, null);
    else onChange(start, day);
  };

  const isBlocked = (day: Day) =>
    daysFromToday(day) < 0 || (isPickingEnd && nightsBetween(start, day) > MAX_NIGHTS);

  return (
    <View>
      <View style={styles.head}>
        <IconButton
          name="chevron-back-outline"
          label="Previous month"
          isDisabled={page === 0}
          onPress={() => setPage(page - 1)}
        />
        <Text variant="bodyStrong" align="center" accessibilityLiveRegion="polite" style={styles.title}>
          {months[page].title}
        </Text>
        <IconButton
          name="chevron-forward-outline"
          label="Next month"
          isDisabled={page === months.length - 1}
          onPress={() => setPage(page + 1)}
        />
      </View>
      <View style={styles.week}>
        {week.map((item) => (
          <Text
            key={item.name}
            variant="caption"
            tone="ink3"
            align="center"
            accessibilityLabel={item.name}
            style={styles.initial}
          >
            {item.initial}
          </Text>
        ))}
      </View>
      <Pager
        count={months.length}
        index={page}
        onIndexChange={setPage}
        progress={progress}
        style={{ minHeight: rows * layout.hit }}
        renderPage={(index) =>
          months[index].weeks.map((days, row) => (
            <View key={row} style={styles.week}>
              {days.map((day, column) => (
                <View key={column} style={styles.cell}>
                  {day ? (
                    <DayCell
                      day={day}
                      isStart={day === start}
                      isEnd={day === end}
                      isBetween={start !== null && end !== null && day > start && day < end}
                      hasRange={start !== null && end !== null}
                      isBlocked={isBlocked(day)}
                      onPress={() => pick(day)}
                    />
                  ) : null}
                </View>
              ))}
            </View>
          ))
        }
      />
    </View>
  );
}

type DayProps = {
  day: Day;
  isStart: boolean;
  isEnd: boolean;
  isBetween: boolean;
  hasRange: boolean;
  isBlocked: boolean;
  onPress: () => void;
};

function DayCell({ day, isStart, isEnd, isBetween, hasRange, isBlocked, onPress }: DayProps) {
  const isEdge = isStart || isEnd;
  const role = isStart ? ', arrival' : isEnd ? ', departure' : '';

  return (
    <>
      {isBetween || (isEdge && hasRange) ? (
        <View style={[styles.band, isStart && styles.bandFromMiddle, isEnd && styles.bandToMiddle]} />
      ) : null}
      <Pressable
        label={`${dateLong(day)}${role}`}
        state={{ selected: isEdge || isBetween }}
        haptic="selection"
        isRepeatable
        isDisabled={isBlocked}
        onPress={onPress}
        style={[styles.day, isEdge && styles.edge]}
      >
        <Text
          variant={isEdge ? 'bodyStrong' : 'body'}
          tone={isEdge ? 'onNight' : isBlocked ? 'ink3' : 'ink'}
          align="center"
          tabular
        >
          {toDate(day).getDate()}
        </Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1 },
  week: { flexDirection: 'row' },
  initial: { flex: 1, paddingVertical: space.s4 },
  cell: { flex: 1, height: layout.hit, alignItems: 'center', justifyContent: 'center' },
  band: {
    position: 'absolute',
    top: space.s4 / 2,
    bottom: space.s4 / 2,
    start: 0,
    end: 0,
    backgroundColor: colors.sandDeep,
  },
  bandFromMiddle: { start: '50%' },
  bandToMiddle: { end: '50%' },
  day: {
    width: space.s40,
    height: space.s40,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  edge: { backgroundColor: colors.night },
});
