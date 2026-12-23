import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  AccessibilityInfo,
  Pressable as NativePressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import type { IconName } from '../data/types';
import { border, colors, cover, layout, maxFontScale, media, radius, space, type } from '../theme';
import { Icon } from './Icon';
import { useReveal } from './KeyboardScope';
import { Text } from './Text';

type Props = Pick<
  TextInputProps,
  | 'value'
  | 'onChangeText'
  | 'placeholder'
  | 'keyboardType'
  | 'textContentType'
  | 'autoComplete'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'autoFocus'
  | 'returnKeyType'
  | 'onSubmitEditing'
  | 'submitBehavior'
  | 'selectTextOnFocus'
> & {
  label: string;
  /** Hides the floating label where a heading above the field already carries it. */
  isLabelHidden?: boolean;
  /** slim: the 52pt search field. */
  size?: 'regular' | 'slim';
  helper?: string;
  error?: string;
  icon?: IconName;
  /** Stands before the value, such as a country code. */
  prefix?: string;
  isMultiline?: boolean;
  /** Shows a counter and stops input at this length. */
  limit?: number;
  inputRef?: RefObject<TextInputInstance | null>;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function Field({
  label,
  isLabelHidden = false,
  size = 'regular',
  helper,
  error,
  icon,
  prefix,
  isMultiline = false,
  limit,
  inputRef,
  onFocus,
  onBlur,
  value = '',
  style,
  ...input
}: Props) {
  const own = useRef<TextInputInstance>(null);
  const field = inputRef ?? own;
  const [isFocused, setFocused] = useState(false);
  const reveal = useReveal();
  const isAtLimit = limit !== undefined && value.length >= limit;

  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  return (
    <View style={style}>
      <NativePressable
        accessible={false}
        onPress={() => field.current?.focus()}
        style={[styles.box, size === 'slim' && styles.slim, isMultiline && styles.tall]}
      >
        <View style={[styles.ring, isFocused && styles.ringFocused, error ? styles.ringError : null]} />
        {icon ? <Icon name={icon} label={label} tone="ink3" /> : null}
        <View style={styles.body}>
          {isLabelHidden ? null : (
            <Text variant="caption" tone={error ? 'danger' : 'ink3'} accessible={false}>
              {label}
            </Text>
          )}
          <View style={styles.line}>
            {prefix ? (
              <Text variant="body" tone="ink2" tabular>
                {prefix}
              </Text>
            ) : null}
            <TextInput
              ref={field}
              {...input}
              value={value}
              maxLength={limit}
              multiline={isMultiline}
              scrollEnabled={isMultiline}
              accessibilityLabel={label}
              accessibilityHint={error ?? helper}
              maxFontSizeMultiplier={maxFontScale}
              placeholderTextColor={colors.ink3}
              selectionColor={colors.night}
              onFocus={() => {
                setFocused(true);
                if (field.current) reveal?.(field.current);
                onFocus?.();
              }}
              onBlur={() => {
                setFocused(false);
                onBlur?.();
              }}
              style={[styles.input, isMultiline && styles.inputTall]}
            />
          </View>
        </View>
      </NativePressable>
      {error || helper || limit !== undefined ? (
        <View style={styles.foot}>
          <Text variant="caption" tone={error ? 'danger' : 'ink3'} style={styles.message}>
            {error ?? helper ?? ''}
          </Text>
          {limit === undefined ? null : (
            <Text
              variant="caption"
              tone={isAtLimit ? 'danger' : 'ink3'}
              tabular
              accessibilityLabel={`${value.length} of ${limit} characters`}
            >
              {`${value.length} / ${limit}`}
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: layout.button,
    paddingHorizontal: space.s16,
    paddingVertical: space.s4,
    borderRadius: radius.field,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  slim: { minHeight: layout.searchField },
  tall: { minHeight: media.row, alignItems: 'flex-start', paddingVertical: space.s8 },
  ring: {
    ...cover,
    borderRadius: radius.field,
    borderWidth: border.line,
    borderColor: colors.line,
    pointerEvents: 'none',
  },
  ringFocused: { borderWidth: border.focus, borderColor: colors.night },
  ringError: { borderColor: colors.danger },
  body: { flex: 1 },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.s8 },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: type.body.lineHeight,
    padding: 0,
    color: colors.ink,
    fontFamily: type.body.fontFamily,
    fontSize: type.body.fontSize,
  },
  inputTall: { minHeight: type.body.lineHeight * 2, textAlignVertical: 'top' },
  foot: {
    marginTop: space.s4,
    paddingHorizontal: space.s4,
    flexDirection: 'row',
    gap: space.s12,
  },
  message: { flex: 1 },
});
