import Ionicons from '@expo/vector-icons/Ionicons';

import type { IconName } from '../data/types';
import { colors, icon, type ColorName } from '../theme';

type Props = {
  name: IconName;
  label: string;
  tone?: ColorName;
  size?: keyof typeof icon;
};

export function Icon({ name, label, tone = 'ink', size = 'regular' }: Props) {
  return (
    <Ionicons
      name={name}
      size={icon[size]}
      color={colors[tone]}
      accessibilityLabel={label}
      allowFontScaling={false}
    />
  );
}
