import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Property } from '../data/types';
import { count } from '../lib/rtl';
import { media, radius, space } from '../theme';
import { Photo } from './Photo';
import { Pressable } from './Pressable';
import { Text } from './Text';

type Props = { property: Property; onPress?: () => void; end?: ReactNode };

/** A property in one line: thumbnail, name, place and stars. */
export function PropertyRow({ property, onPress, end }: Props) {
  const place = `${property.area}, ${property.city} · ${count(property.stars, 'star')}`;
  const content = (
    <>
      <Photo source={property.photos[0]} style={styles.photo} />
      <View style={styles.fill}>
        <Text variant="bodyStrong">{property.name}</Text>
        <Text variant="caption" tone="ink2">
          {place}
        </Text>
      </View>
    </>
  );

  return (
    <View style={styles.row}>
      {onPress ? (
        <Pressable label={`${property.name}, ${place}`} onPress={onPress} style={styles.main}>
          {content}
        </Pressable>
      ) : (
        <View style={styles.main}>{content}</View>
      )}
      {end}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  photo: { width: media.mini, height: media.mini, borderRadius: radius.thumb },
  fill: { flex: 1 },
});
