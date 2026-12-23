import { Image } from 'expo-image';

import { mark } from '../theme';

const files = {
  night: require('../assets/brand/gospot-logo-en-light-2000.png'),
  light: require('../assets/brand/gospot-logo-en-dark-2000.png'),
};

type Props = {
  /** What it stands on: white and yellow on night or a photograph, night and yellow on light. */
  on?: keyof typeof files;
  size?: keyof typeof mark.logo;
  isHeader?: boolean;
};

/** The English logo of the identity, as supplied. Its G is the pin itself. */
export function Logo({ on = 'night', size = 'regular', isHeader = false }: Props) {
  return (
    <Image
      source={files[on]}
      contentFit="contain"
      enforceEarlyResizing
      accessible
      accessibilityRole={isHeader ? 'header' : 'image'}
      accessibilityLabel="GoSpot"
      style={mark.logo[size]}
    />
  );
}
