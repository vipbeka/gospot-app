import { useRef } from 'react';
import { View, type ScrollViewInstance } from 'react-native';

import type { Day } from '../data/types';
import { dateLong } from '../lib/format';
import { layout } from '../theme';
import { ChipRow } from './ChipRow';
import { FilterChip } from './FilterChip';

type Props = { days: Day[]; value: Day; onChange: (day: Day) => void };

export function DateChips({ days, value, onChange }: Props) {
  const scroll = useRef<ScrollViewInstance>(null);
  const opening = useRef(value);
  const measured = useRef({ content: 0, frame: 0, chip: -1 });

  /** Brings the day chosen beforehand fully into view as the row opens. Offsets count from the left edge. */
  const measure = (part: Partial<typeof measured.current>) => {
    Object.assign(measured.current, part);
    const { content, frame, chip } = measured.current;
    if (content === 0 || frame === 0 || chip < 0) return;
    if (chip < content - frame) scroll.current?.scrollTo({ x: Math.max(0, chip - layout.gutter), animated: false });
    measured.current.chip = -1;
  };

  return (
    <ChipRow
      scrollRef={scroll}
      onLayout={({ nativeEvent }) => measure({ frame: nativeEvent.layout.width })}
      onContentSizeChange={(content) => measure({ content })}
    >
      {days.map((day) => (
        <View
          key={day}
          onLayout={
            day === opening.current ? ({ nativeEvent }) => measure({ chip: nativeEvent.layout.x }) : undefined
          }
        >
          <FilterChip label={dateLong(day)} isActive={day === value} onPress={() => onChange(day)} />
        </View>
      ))}
    </ChipRow>
  );
}
