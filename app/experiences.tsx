import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear } from '../components/Appear';
import { ChipRow } from '../components/ChipRow';
import { CrossFade } from '../components/CrossFade';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { ExperienceTile, ExperienceTileSkeleton } from '../components/ExperienceCard';
import { ExperienceSheet } from '../components/ExperienceSheet';
import { FilterChip } from '../components/FilterChip';
import { Screen } from '../components/Screen';
import { experienceCategories } from '../data/experiences';
import type { Experience, ExperienceCategory } from '../data/types';
import { getExperiences, useLoad } from '../lib/mock-api';
import { layout, space } from '../theme';

const ALL = 'All';

export default function Experiences() {
  const [category, setCategory] = useState<ExperienceCategory | typeof ALL>(ALL);
  const [experience, setExperience] = useState<Experience | null>(null);
  const { status, data, reload } = useLoad(getExperiences, 'experiences');

  const list = (data ?? []).filter((item) => category === ALL || item.categories.includes(category));

  return (
    <Screen
      title="Experiences"
      pinned={
        <View style={styles.chips}>
          <ChipRow>
            {[ALL, ...experienceCategories].map((item) => (
              <FilterChip
                key={item}
                label={item}
                isActive={item === category}
                onPress={() => setCategory(item as typeof category)}
              />
            ))}
          </ChipRow>
        </View>
      }
    >
      <View style={styles.content}>
        {status === 'error' ? (
          <ErrorState onRetry={reload} />
        ) : status === 'loading' ? (
          <View style={styles.list}>
            <ExperienceTileSkeleton />
            <ExperienceTileSkeleton />
            <ExperienceTileSkeleton />
          </View>
        ) : (
          <CrossFade token={category}>
            {list.length === 0 ? (
              <EmptyState
                icon="compass-outline"
                iconLabel="Experiences"
                title="No experiences in this category"
                body="See them all, or pick another category."
                action="See all"
                onAction={() => {
                  setCategory(ALL);
                  if (data?.length === 0) reload();
                }}
              />
            ) : (
              <View style={styles.list}>
                {list.map((item, index) => (
                  <Appear key={item.id} index={index}>
                    <ExperienceTile experience={item} onPress={() => setExperience(item)} />
                  </Appear>
                ))}
              </View>
            )}
          </CrossFade>
        )}
      </View>

      <ExperienceSheet experience={experience} onClose={() => setExperience(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { minHeight: layout.filterRow, justifyContent: 'center' },
  content: { paddingTop: space.s8, paddingHorizontal: layout.gutter },
  list: { gap: layout.listGap },
});
