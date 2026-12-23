import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { aboutText, appVersion, legal } from '../data/account';
import { colors, layout, media, radius, space } from '../theme';
import { CrossFade } from './CrossFade';
import { LegalText } from './LegalSheet';
import { ListRow } from './ListRow';
import { Logo } from './Logo';
import { Pattern } from './Pattern';
import { RowGroup } from './RowGroup';
import { Sheet } from './Sheet';
import { Text } from './Text';
import { TextButton } from './TextButton';

type Page = 'about' | 'terms' | 'privacy';

type Props = { isOpen: boolean; onClose: () => void };

/** The legal pages open in the same sheet, so there is never a sheet over a sheet. */
export function AboutSheet({ isOpen, onClose }: Props) {
  const [page, setPage] = useState<Page>('about');

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      onClosed={() => setPage('about')}
      title={page === 'about' ? 'About GoSpot' : legal[page].title}
      detent="medium"
      end={page === 'about' ? null : <TextButton label="Back" spoken="Back to About GoSpot" onPress={() => setPage('about')} />}
    >
      <CrossFade token={page}>
        {page === 'about' ? (
          <View style={styles.box}>
            <View style={styles.banner}>
              <Pattern name="night" />
              <Logo />
            </View>
            <Text variant="sm" tone="ink2" style={styles.about}>
              {aboutText}
            </Text>
            <RowGroup>
              <ListRow icon="information-circle-outline" label="Version" value={appVersion} />
              <ListRow icon="document-text-outline" label={legal.terms.title} onPress={() => setPage('terms')} />
              <ListRow
                icon="shield-checkmark-outline"
                label={legal.privacy.title}
                onPress={() => setPage('privacy')}
              />
            </RowGroup>
          </View>
        ) : (
          <LegalText id={page} />
        )}
      </CrossFade>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: space.s8, paddingHorizontal: layout.gutter },
  banner: {
    height: media.banner,
    borderRadius: radius.image,
    backgroundColor: colors.night,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  about: { marginVertical: space.s16 },
});
