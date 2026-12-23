import { router, useNavigation } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Banner } from '../../components/Banner';
import { Field } from '../../components/Field';
import { Icon } from '../../components/Icon';
import { useKeyboardOpen } from '../../components/KeyboardScope';
import { LegalSheet } from '../../components/LegalSheet';
import { LinkedLine } from '../../components/LinkedLine';
import { Pressable } from '../../components/Pressable';
import { PrimaryButton } from '../../components/PrimaryButton';
import { RadioRow } from '../../components/Radio';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { StickyBar } from '../../components/StickyBar';
import { Text } from '../../components/Text';
import { countries, type LegalId } from '../../data/account';
import { sendCode } from '../../lib/mock-api';
import { border, colors, layout, motion, radius, space } from '../../theme';

const MIN_DIGITS = 10;
const MAX_DIGITS = 11;

const group = (digits: string) =>
  [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(Boolean).join(' ');

export default function Phone() {
  const navigation = useNavigation();
  const [country, setCountry] = useState(countries[0]);
  const [digits, setDigits] = useState('');
  const [hasError, setError] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const [isChoosing, setChoosing] = useState(false);
  const [legalId, setLegalId] = useState<LegalId | null>(null);
  const isKeyboardOpen = useKeyboardOpen();
  const pendingCheck = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isValid = digits.length >= MIN_DIGITS && digits.length <= MAX_DIGITS;

  const edit = (text: string) => {
    setDigits(text.replace(/\D/g, '').slice(0, MAX_DIGITS));
    setError(false);
    setFailed(false);
  };

  const check = () => {
    clearTimeout(pendingCheck.current);
    pendingCheck.current = setTimeout(
      () => setError(digits.length > 0 && !isValid),
      motion.state.duration,
    );
  };

  const send = async () => {
    if (!isValid) return;
    setBusy(true);
    setFailed(false);
    try {
      await sendCode(digits);
      if (navigation.isFocused()) {
        const national = digits.replace(/^0/, '');
        router.push({ pathname: '/verify', params: { phone: `${country.dial} ${group(national)}` } });
      }
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <Screen
      isBranded
      sticky={
        <StickyBar
          isBare
          end={
            <View style={styles.actions}>
              {hasFailed ? (
                <Banner
                  text="The code was not sent. Try again."
                  action={{ label: 'Try again', onPress: send }}
                />
              ) : null}
              <PrimaryButton label="Send code" onPress={send} isBusy={isBusy} isDisabled={!isValid} />
              {isKeyboardOpen ? null : (
                <LinkedLine
                  isCentered
                  parts={[
                    'By continuing you agree to the ',
                    { label: 'terms', onPress: () => setLegalId('terms') },
                    ' and ',
                    { label: 'privacy policy', onPress: () => setLegalId('privacy') },
                    '.',
                  ]}
                />
              )}
            </View>
          }
        />
      }
    >
      <View style={styles.content}>
        <Text variant="h1" accessibilityRole="header">
          Your phone number
        </Text>
        <Text variant="body" tone="ink2" style={styles.lead}>
          We will send a 6-digit code to confirm it.
        </Text>

        <Pressable
          label={`Country: ${country.name} ${country.dial}`}
          hint="Opens the list of countries"
          onPress={() => setChoosing(true)}
          style={styles.country}
        >
          <Text variant="h3" accessible={false}>
            {country.flag}
          </Text>
          <Text variant="bodyStrong" tabular style={styles.fill}>
            {`${country.name} ${country.dial}`}
          </Text>
          <Icon name="chevron-down-outline" label="Change country" tone="ink2" />
        </Pressable>

        <Field
          label="Phone number"
          value={group(digits)}
          onChangeText={edit}
          onBlur={check}
          onFocus={() => clearTimeout(pendingCheck.current)}
          placeholder={country.sample}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel-national"
          returnKeyType="done"
          onSubmitEditing={send}
          prefix={country.dial}
          helper={country.hint}
          error={hasError ? 'Enter a valid 10-digit phone number' : undefined}
        />
      </View>

      <Sheet isOpen={isChoosing} onClose={() => setChoosing(false)} title="Country" detent="medium">
        {countries.map((item) => (
          <RadioRow
            key={item.id}
            label={item.name}
            isInSheet
            isSelected={item.id === country.id}
            start={
              <Text variant="h3" accessible={false}>
                {item.flag}
              </Text>
            }
            end={
              <Text variant="body" tone="ink2" tabular>
                {item.dial}
              </Text>
            }
            onPress={() => {
              setCountry(item);
              setChoosing(false);
            }}
          />
        ))}
      </Sheet>
      <LegalSheet id={legalId} onClose={() => setLegalId(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space.s20, paddingHorizontal: layout.gutter },
  lead: { marginTop: space.s8, marginBottom: space.s24 },
  country: {
    minHeight: layout.button,
    marginBottom: space.s12,
    paddingHorizontal: space.s16,
    borderRadius: radius.field,
    borderWidth: border.line,
    borderColor: colors.line,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s12,
  },
  fill: { flex: 1 },
  actions: { gap: space.s12 },
});
