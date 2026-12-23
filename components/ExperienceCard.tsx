import { StyleSheet, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { propertyById } from '../data/properties';
import type { Experience } from '../data/types';
import { money } from '../lib/format';
import { useStore } from '../lib/storage';
import { layout, media, radius, space } from '../theme';
import { cardStyles } from './Card';
import { Photo } from './Photo';
import { Pressable, usePressStyle } from './Pressable';
import { SecondaryButton, SecondaryButtonSkeleton } from './SecondaryButton';
import { Skeleton } from './Skeleton';
import { Tag } from './Tag';
import { Text } from './Text';
import { TextButton } from './TextButton';

export const originOf = (experience: Experience) =>
  `From ${experience.propertyId ? propertyById(experience.propertyId)?.name : experience.city}`;

const priceOf = (experience: Experience) => `${money(experience.price)} per person`;

const factsOf = (experience: Experience) => `${experience.duration} · ${priceOf(experience)}`;

const spokenAdd = (experience: Experience, isAdded: boolean) =>
  isAdded ? `${experience.name} is in your trip` : `Add ${experience.name} to your trip`;

const useIsAdded = (experience: Experience) =>
  useStore((state) => state.extras.some((extra) => extra.kind === 'experience' && extra.itemId === experience.id));

type Props = { experience: Experience; onPress: () => void };

/** For horizontal rows. Inside a property it also carries its own add button. */
export function ExperienceCard({ experience, onPress, hasAction = false }: Props & { hasAction?: boolean }) {
  const pressed = useSharedValue(0);
  const feedback = usePressStyle(pressed);
  const isAdded = useIsAdded(experience);

  return (
    <Animated.View style={[cardStyles.surface, styles.narrow, feedback]}>
      <Pressable progress={pressed} label={`${experience.name}, ${factsOf(experience)}`} onPress={onPress}>
        <Photo source={experience.photo} focus={experience.focus} style={styles.photo} />
        <View style={[cardStyles.body, hasAction && styles.tight]}>
          <Text variant="h3" numberOfLines={2}>
            {experience.name}
          </Text>
          <Text variant="caption" tone="ink2" tabular>
            {experience.duration}
          </Text>
          <Text variant="caption" tone="ink2" tabular>
            {priceOf(experience)}
          </Text>
        </View>
      </Pressable>
      {hasAction ? (
        <TextButton
          label={isAdded ? 'Added' : 'Add'}
          spoken={spokenAdd(experience, isAdded)}
          tone={isAdded ? 'success' : 'night'}
          onPress={onPress}
          style={styles.add}
        />
      ) : null}
    </Animated.View>
  );
}

export function ExperienceCardSkeleton({ hasAction = false }: { hasAction?: boolean }) {
  return (
    <View style={[cardStyles.surface, styles.narrow]}>
      <Skeleton radius={0} style={styles.photo} />
      <View style={[cardStyles.body, hasAction && styles.tight]}>
        <Skeleton line="h3" width="70%" />
        <Skeleton line="caption" width="40%" />
        <Skeleton line="caption" width="75%" />
      </View>
      {hasAction ? <Skeleton width={space.s32} height={space.s12} style={[styles.add, styles.addBone]} /> : null}
    </View>
  );
}

/** Full-width card for the experiences screen. */
export function ExperienceTile({ experience, onPress }: Props) {
  const pressed = useSharedValue(0);
  const feedback = usePressStyle(pressed);
  const isAdded = useIsAdded(experience);

  return (
    <Animated.View style={[cardStyles.surface, feedback]}>
      <Pressable
        progress={pressed}
        label={`${experience.name}, ${originOf(experience)}, ${factsOf(experience)}, includes ${experience.includes.join(', ')}`}
        onPress={onPress}
      >
        <Photo source={experience.photo} focus={experience.focus} style={styles.photoFull} />
        <View style={styles.main}>
          <Text variant="h2">{experience.name}</Text>
          <Text variant="caption" tone="ink3">
            {originOf(experience)}
          </Text>
          <Text variant="smStrong" tabular style={styles.facts}>
            {factsOf(experience)}
          </Text>
          <View style={styles.includes}>
            <Text variant="caption" tone="ink2">
              Includes
            </Text>
            {experience.includes.map((item) => (
              <Tag key={item} label={item} />
            ))}
          </View>
        </View>
      </Pressable>
      <SecondaryButton
        label={isAdded ? 'Added to your trip' : 'Add to trip'}
        spoken={spokenAdd(experience, isAdded)}
        icon={isAdded ? 'checkmark-circle-outline' : undefined}
        tone={isAdded ? 'success' : 'ink'}
        onPress={onPress}
        style={styles.action}
      />
    </Animated.View>
  );
}

export function ExperienceTileSkeleton() {
  return (
    <View style={cardStyles.surface}>
      <Skeleton radius={0} style={styles.photoFull} />
      <View style={styles.main}>
        <Skeleton line="h2" width="50%" />
        <Skeleton line="caption" width="30%" />
        <Skeleton line="smStrong" width="55%" style={styles.facts} />
        <Skeleton width="70%" holds={['caption']} around={space.s4 * 2} radius={radius.chip} style={styles.includes} />
      </View>
      <SecondaryButtonSkeleton style={styles.action} />
    </View>
  );
}

const styles = StyleSheet.create({
  narrow: { width: layout.narrowCard },
  photo: { height: media.experience },
  tight: { paddingBottom: 0 },
  add: { marginTop: 'auto', alignSelf: 'flex-end', paddingHorizontal: layout.cardPadding },
  photoFull: { height: media.experienceFull },
  main: { paddingTop: layout.cardPadding, paddingHorizontal: layout.cardPadding },
  facts: { marginTop: space.s8 },
  includes: { marginTop: space.s12, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.s8 },
  action: { margin: layout.cardPadding },
  addBone: { marginTop: space.s16, marginBottom: space.s16, marginHorizontal: layout.cardPadding },
});
