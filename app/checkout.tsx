import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { Banner } from '../components/Banner';
import { BookingCard } from '../components/BookingCard';
import { cancellationOf } from '../components/Cancellation';
import { Card, cardStyles } from '../components/Card';
import { Checkbox } from '../components/Checkbox';
import { Divider } from '../components/Divider';
import { ExperienceSheet } from '../components/ExperienceSheet';
import { Field } from '../components/Field';
import { LegalSheet } from '../components/LegalSheet';
import { LinkedLine } from '../components/LinkedLine';
import { Photo } from '../components/Photo';
import { Pressable } from '../components/Pressable';
import { PriceSummary } from '../components/PriceSummary';
import { PrimaryButton } from '../components/PrimaryButton';
import { PropertyRow } from '../components/PropertyRow';
import { RadioRow } from '../components/Radio';
import { Screen } from '../components/Screen';
import { StayFacts } from '../components/StayFacts';
import { StickyBar } from '../components/StickyBar';
import { SuccessMark } from '../components/SuccessMark';
import { TableSheet } from '../components/TableSheet';
import { Text, useEnlarged, useLineLimit } from '../components/Text';
import { TextButton } from '../components/TextButton';
import type { LegalId } from '../data/account';
import { paymentLabel, paymentMethods } from '../data/bookings';
import { restaurants } from '../data/dining';
import { experiences } from '../data/experiences';
import { propertyById } from '../data/properties';
import type { Experience, PaymentMethod, Photo as PhotoSource, Restaurant } from '../data/types';
import { money } from '../lib/format';
import { confirmBooking, nightsBetween, quote } from '../lib/mock-api';
import { whole } from '../lib/rtl';
import { displayName, getState, setState, useStore } from '../lib/storage';
import { colors, haptics, layout, mark, media, radius, space } from '../theme';

const MIN_NAME = 3;
const PHONE_DIGITS = { min: 10, max: 15 };
const NOTE_LIMIT = 200;
const emailShape = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** One route, two states: the form, then the confirmation that replaces it. */
export default function Checkout() {
  const { ref } = useLocalSearchParams<{ ref?: string }>();
  return ref ? <Confirmed bookingRef={ref} /> : <Review />;
}

/** What is being booked, fixed when the form opens. */
function readDraft() {
  const { selection, stay } = getState();
  const property = selection ? propertyById(selection.propertyId) : undefined;
  const room = property?.rooms.find((item) => item.id === selection?.roomId);
  if (!selection || !property || !room || !stay.start || !stay.end) return null;
  const { start, end, adults, children, rooms } = stay;
  const { rateId } = selection;
  return { property, room, rateId, nightly: room.rates[rateId], stay: { start, end, adults, children, rooms } };
}

function Review() {
  const [draft] = useState(readDraft);
  if (!draft) return <Redirect href="/" />;
  return <Form draft={draft} />;
}

function Form({ draft }: { draft: NonNullable<ReturnType<typeof readDraft>> }) {
  const { property, room, rateId, nightly, stay } = draft;
  const [name, setName] = useState(() => displayName(getState()));
  const [email, setEmail] = useState(() => getState().profile.email);
  const [phone, setPhone] = useState(() => getState().profile.phone);
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState({ name: false, email: false, phone: false });
  const [payment, setPayment] = useState<PaymentMethod>('arrival');
  const [hasAgreed, setAgreed] = useState(false);
  const isEnlarged = useEnlarged();
  const [isBusy, setBusy] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const [legalId, setLegalId] = useState<LegalId | null>(null);
  const emailInput = useRef<TextInputInstance>(null);
  const phoneInput = useRef<TextInputInstance>(null);
  const noteInput = useRef<TextInputInstance>(null);

  const digits = phone.replace(/\D/g, '').length;
  const isNameValid = name.trim().length >= MIN_NAME;
  const isPhoneValid = digits >= PHONE_DIGITS.min && digits <= PHONE_DIGITS.max;
  const isEmailValid = email.trim() === '' || emailShape.test(email.trim());
  const canConfirm = hasAgreed && isNameValid && isPhoneValid;
  const { total } = quote(nightly, nightsBetween(stay.start, stay.end), stay.rooms);

  const touch = (field: keyof typeof touched) => setTouched((current) => ({ ...current, [field]: true }));

  const confirm = async () => {
    if (!canConfirm || isBusy) return;
    if (!isEmailValid) {
      touch('email');
      emailInput.current?.focus();
      return;
    }
    setBusy(true);
    setFailed(false);
    try {
      const booking = await confirmBooking({
        propertyId: property.id,
        roomId: room.id,
        rateId,
        nightly,
        ...stay,
        payment,
        guest: { name: name.trim(), email: email.trim(), phone: phone.trim(), note: note.trim() },
      });
      haptics.success();
      router.replace({ pathname: '/checkout', params: { ref: booking.ref } });
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };

  return (
    <Screen
      title="Confirm booking"
      isLocked={isBusy}
      sticky={
        <StickyBar
          summary={
            hasFailed ? (
              <View style={styles.failure}>
                <Banner text="The booking was not confirmed. Try again." />
              </View>
            ) : null
          }
          end={
            <PrimaryButton
              size="bar"
              label={`Confirm booking · ${money(total)}`}
              busyLabel="Confirming…"
              isBusy={isBusy}
              isDisabled={!canConfirm}
              onPress={confirm}
            />
          }
        />
      }
      contentStyle={styles.form}
    >
      <PropertyRow
        property={property}
        end={<TextButton label="Edit" spoken="Edit the room and rate" onPress={router.back} isDisabled={isBusy} />}
      />
      <StayFacts stay={stay} roomName={room.shortName} />

      <Section title="Guest details">
        <View style={styles.fields}>
          <Field
            label="Name"
            value={name}
            onChangeText={setName}
            onBlur={() => touch('name')}
            textContentType="name"
            autoComplete="name"
            autoCorrect={false}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailInput.current?.focus()}
            error={touched.name && !isNameValid ? 'Write the name as it appears on your ID' : undefined}
          />
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            onBlur={() => touch('email')}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => phoneInput.current?.focus()}
            inputRef={emailInput}
            error={touched.email && !isEmailValid ? 'Write your email like this: name@example.com' : undefined}
          />
          <Field
            label="Phone number"
            value={phone}
            onChangeText={(text) => setPhone(text.replace(/[^\d+ ]/g, ''))}
            onBlur={() => touch('phone')}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => noteInput.current?.focus()}
            inputRef={phoneInput}
            error={touched.phone && !isPhoneValid ? 'Enter a valid 10-digit phone number' : undefined}
          />
          <Field
            label="Notes for the hotel (optional)"
            value={note}
            onChangeText={setNote}
            isMultiline
            limit={NOTE_LIMIT}
            returnKeyType="done"
            submitBehavior="blurAndSubmit"
            onSubmitEditing={confirm}
            inputRef={noteInput}
          />
        </View>
      </Section>

      <Section title="Payment method">
        <Card>
          <View accessibilityRole="radiogroup">
            {paymentMethods.map((method, index) => (
              <View key={method.id}>
                {index > 0 ? <Divider isInset /> : null}
                <RadioRow
                  label={method.label}
                  note={method.note}
                  isSelected={method.id === payment}
                  onPress={() => setPayment(method.id)}
                />
              </View>
            ))}
          </View>
        </Card>
      </Section>

      <Section title="Price summary">
        <PriceSummary nightly={nightly} start={stay.start} end={stay.end} rooms={stay.rooms} />
        <Text variant="caption" tone="ink2" tabular style={styles.terms}>
          {`${paymentLabel(payment)} · ${cancellationOf(stay.start, rateId).text}`}
        </Text>
      </Section>

      <View style={!isEnlarged && styles.agreement}>
        <Pressable
          role="checkbox"
          label="I agree to the terms and cancellation policy"
          state={{ checked: hasAgreed }}
          haptic="selection"
          isRepeatable
          onPress={() => setAgreed(!hasAgreed)}
          style={styles.agree}
        >
          <Checkbox isChecked={hasAgreed} />
          <Text variant="sm">I agree to the </Text>
        </Pressable>
        <LinkedLine
          variant="sm"
          tone="ink"
          parts={[
            { label: 'terms', onPress: () => setLegalId('bookingTerms') },
            ' and ',
            { label: 'cancellation policy', onPress: () => setLegalId('cancellation') },
          ]}
          style={isEnlarged && styles.agreementLinks}
        />
      </View>

      <LegalSheet id={legalId} onClose={() => setLegalId(null)} />
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="h2" accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Confirmed({ bookingRef }: { bookingRef: string }) {
  const booking = useStore((state) => state.bookings.find((item) => item.ref === bookingRef));
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);

  useEffect(() => {
    setState({ selection: null });
  }, []);

  if (!booking) return <Redirect href="/trips" />;

  const table = restaurants.find((item) => item.propertyId === booking.propertyId) ?? restaurants[0];
  const trip = experiences.find((item) => item.propertyId === booking.propertyId) ?? experiences[0];

  return (
    <Screen nav="none" mastheadPattern="full" overlap={space.s40} contentStyle={styles.confirmed}>
      <View style={styles.done}>
        <View style={styles.ring}>
          <SuccessMark />
        </View>
        <Text variant="h1" align="center" accessibilityRole="header">
          Booking confirmed
        </Text>
        <Text variant="sm" tone="ink2" align="center">
          {'Booking number '}
          <Text variant="smStrong" tone="night" tabular>
            {whole(booking.ref)}
          </Text>
        </Text>
      </View>

      <BookingCard booking={booking} hasAction={false} />
      <PriceSummary {...booking} />
      <Text variant="caption" tone="ink2" align="center" tabular>
        {`${paymentLabel(booking.payment)} · ${cancellationOf(booking.start, booking.rateId).text}`}
      </Text>

      <View style={styles.upsells}>
        <Upsell
          photo={table.photo}
          label={`Book a table at ${whole(table.name)}`}
          onPress={() => setRestaurant(table)}
        />
        <Upsell
          photo={trip.photo}
          focus={trip.focus}
          label={`${trip.name} · ${money(trip.price)}`}
          onPress={() => setExperience(trip)}
        />
      </View>

      <View style={styles.exits}>
        <PrimaryButton
          label="Manage booking"
          onPress={() => router.push(`/booking/${encodeURIComponent(booking.ref)}`)}
        />
        <TextButton label="Home" onPress={() => router.dismissTo('/')} />
      </View>

      <TableSheet restaurant={restaurant} view="form" onClose={() => setRestaurant(null)} />
      <ExperienceSheet experience={experience} onClose={() => setExperience(null)} />
    </Screen>
  );
}

type UpsellProps = { photo: PhotoSource; focus?: number; label: string; onPress: () => void };

function Upsell({ photo, focus, label, onPress }: UpsellProps) {
  const lines = useLineLimit(2);

  return (
    <Pressable label={label} onPress={onPress} style={[cardStyles.surface, styles.upsell]}>
      <Photo source={photo} focus={focus} style={styles.upsellPhoto} />
      <View style={styles.upsellText}>
        <Text variant="smStrong" tabular numberOfLines={lines}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  form: { paddingTop: space.s8, paddingHorizontal: layout.gutter, gap: space.s16 },
  section: { marginTop: space.s12 },
  sectionTitle: { marginBottom: space.s12 },
  fields: { gap: space.s16 },
  terms: { marginTop: space.s12 },
  agreement: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  agree: { minHeight: layout.hit, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  agreementLinks: { paddingStart: mark.checkbox + space.s12 },
  failure: { paddingTop: space.s12, paddingHorizontal: layout.gutter },
  confirmed: { paddingHorizontal: layout.gutter, gap: space.s16 },
  done: { alignItems: 'center' },
  ring: { marginBottom: space.s8, padding: space.s8, borderRadius: radius.chip, backgroundColor: colors.sand },
  upsells: { flexDirection: 'row', justifyContent: 'space-between' },
  upsell: { width: '48%', minHeight: media.upsell },
  upsellPhoto: { height: media.mini },
  upsellText: { flex: 1, padding: space.s8, justifyContent: 'center' },
  exits: { marginTop: space.s8, gap: space.s4 },
});
