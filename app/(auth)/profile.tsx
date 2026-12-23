import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { Banner } from '../../components/Banner';
import { ChipRow } from '../../components/ChipRow';
import { Field } from '../../components/Field';
import { FilterChip } from '../../components/FilterChip';
import { Monogram } from '../../components/Monogram';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { TextButton } from '../../components/TextButton';
import { interestOptions, profileCities } from '../../data/account';
import { saveProfile } from '../../lib/mock-api';
import { displayName, getState } from '../../lib/storage';
import { haptics, layout, space } from '../../theme';

const MIN_NAME = 3;
const MIN_INTERESTS = 2;
const MAX_INTERESTS = 4;
const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ProfileSetup() {
  const isEditing = useLocalSearchParams<{ edit?: string }>().edit === '1';
  const navigation = useNavigation();
  const saved = getState().profile;
  const [name, setName] = useState(isEditing ? displayName(getState()) : saved.name);
  const [email, setEmail] = useState(saved.email);
  const [city, setCity] = useState(saved.city);
  const [interests, setInterests] = useState(saved.interests);
  const [hasEmailError, setEmailError] = useState(false);
  const [saving, setSaving] = useState<'all' | 'name' | null>(null);
  const [hasFailed, setFailed] = useState(false);
  const emailInput = useRef<TextInputInstance>(null);

  const isEmailValid = email.trim() === '' || emailShape.test(email.trim());
  const isComplete = name.trim().length >= MIN_NAME && interests.length >= MIN_INTERESTS;

  const toggleInterest = (interest: string) => {
    if (interests.includes(interest)) {
      setInterests(interests.filter((item) => item !== interest));
      return;
    }
    if (interests.length === MAX_INTERESTS) haptics.soft();
    setInterests([...interests, interest].slice(-MAX_INTERESTS));
  };

  const leave = () => {
    if (isEditing) {
      router.back();
      return;
    }
    router.dismissAll();
    router.replace('/');
  };

  const store = async (scope: 'all' | 'name') => {
    setSaving(scope);
    setFailed(false);
    const profile =
      scope === 'all'
        ? { ...saved, name: name.trim(), email: email.trim(), city, interests }
        : { ...saved, name: name.trim() };
    try {
      await saveProfile(profile, scope === 'all');
      if (navigation.isFocused()) leave();
    } catch {
      setFailed(true);
      setSaving(null);
    }
  };

  const submit = () => {
    if (!isEmailValid) {
      setEmailError(true);
      emailInput.current?.focus();
      return;
    }
    if (isComplete) store('all');
  };

  return (
    <Screen isBranded onBack={isEditing ? router.back : null}>
      <View style={styles.content}>
        <Text variant="h1" accessibilityRole="header">
          Tell us about you
        </Text>
        <Text variant="body" tone="ink2" style={styles.lead}>
          We use this to suggest what suits you.
        </Text>
        <View style={styles.monogram}>
          <Monogram name={name} />
        </View>

        <View style={styles.fields}>
          <Field
            label="Full name"
            value={name}
            onChangeText={setName}
            textContentType="name"
            autoComplete="name"
            autoCorrect={false}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailInput.current?.focus()}
          />
          <Field
            label="Email (optional)"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setEmailError(false);
            }}
            onBlur={() => setEmailError(!isEmailValid)}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={submit}
            inputRef={emailInput}
            error={hasEmailError ? 'Write your email like this: name@example.com' : undefined}
          />

          <View style={styles.group}>
            <Text variant="caption" tone="ink3">
              City
            </Text>
            <ChipRow isWrapping>
              {profileCities.map((item) => (
                <FilterChip key={item} label={item} isActive={item === city} onPress={() => setCity(item)} />
              ))}
            </ChipRow>
          </View>

          <View style={styles.group}>
            <Text variant="caption" tone="ink3">
              Interests
            </Text>
            <ChipRow isWrapping>
              {interestOptions.map((item) => (
                <FilterChip
                  key={item}
                  label={item}
                  isActive={interests.includes(item)}
                  onPress={() => toggleInterest(item)}
                />
              ))}
            </ChipRow>
            <Text variant="caption" tone="ink3">
              Pick two to four. Our suggestions start from them.
            </Text>
          </View>
        </View>

        {hasFailed ? <Banner text="That was not saved. Try again." /> : null}

        <View style={styles.actions}>
          <TextButton label="Later" isDisabled={saving !== null} onPress={() => store('name')} />
          <PrimaryButton
            label="Done"
            onPress={submit}
            isBusy={saving === 'all'}
            isDisabled={!isComplete || saving === 'name'}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space.s20, paddingHorizontal: layout.gutter },
  lead: { marginTop: space.s8 },
  monogram: { marginVertical: space.s24, alignItems: 'center' },
  fields: { gap: space.s16, marginBottom: space.s24 },
  group: { gap: space.s12 },
  actions: { marginTop: space.s12, gap: space.s4 },
});
