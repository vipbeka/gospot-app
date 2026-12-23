import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { OTPInput } from '../../components/OTPInput';
import { Screen } from '../../components/Screen';
import { Text } from '../../components/Text';
import { TextButton } from '../../components/TextButton';
import { showToast } from '../../components/Toast';
import { sendCode, verifyCode } from '../../lib/mock-api';
import { whole } from '../../lib/rtl';
import { getState, signInAsMember } from '../../lib/storage';
import { haptics, layout, motion, space } from '../../theme';

const LENGTH = 6;
const COOLDOWN = 30;

type Status = 'idle' | 'checking' | 'error' | 'success';

export default function Verify() {
  const { phone = '' } = useLocalSearchParams<{ phone: string }>();
  const navigation = useNavigation();
  const input = useRef<TextInputInstance>(null);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [rejections, setRejections] = useState(0);
  const [round, setRound] = useState(0);

  const enter = (next: string) => {
    if (status === 'checking' || status === 'success') return;
    if (status === 'error') setStatus('idle');
    setCode(next);
    if (next.length === LENGTH) submit(next);
  };

  const submit = async (entered: string) => {
    setStatus('checking');
    const isRight = await verifyCode(entered);
    if (!navigation.isFocused()) return;
    if (isRight) {
      haptics.success();
      setStatus('success');
      signInAsMember(phone);
      setTimeout(leave, motion.state.duration);
      return;
    }
    haptics.error();
    setStatus('error');
    setRejections((current) => current + 1);
    setCode('');
    input.current?.focus();
  };

  const leave = () => {
    if (!getState().session?.profileComplete) {
      router.replace('/profile');
      return;
    }
    router.dismissAll();
    router.replace('/');
  };

  const resend = () => {
    sendCode('').catch(() => undefined);
    setRound(round + 1);
    setCode('');
    setStatus('idle');
    showToast('A new code is on its way');
    input.current?.focus();
  };

  return (
    <Screen isBranded>
      <View style={styles.content}>
        <Text variant="h1" accessibilityRole="header">
          Enter the code
        </Text>
        <View style={styles.sent}>
          <Text variant="body" tone="ink2" tabular style={styles.fill}>
            {`Sent to ${whole(phone)}`}
          </Text>
          <TextButton label="Edit" spoken="Edit the phone number" onPress={router.back} />
        </View>

        <OTPInput
          value={code}
          onChange={enter}
          status={status === 'checking' ? 'idle' : status}
          isLocked={status === 'checking' || status === 'success'}
          rejections={rejections}
          inputRef={input}
        />

        <View style={styles.message} accessibilityLiveRegion="polite">
          {status === 'error' ? (
            <Text variant="sm" tone="danger" align="center" accessibilityRole="alert">
              That code is not right. Try again.
            </Text>
          ) : status === 'checking' ? (
            <Text variant="sm" tone="ink2" align="center">
              Checking…
            </Text>
          ) : null}
        </View>

        <Resend key={round} onResend={resend} />
      </View>
    </Screen>
  );
}

function Resend({ onResend }: { onResend: () => void }) {
  const [left, setLeft] = useState(COOLDOWN);

  useEffect(() => {
    const deadline = Date.now() + COOLDOWN * 1000;
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, []);

  if (left === 0) return <TextButton label="Send a new code" onPress={onResend} style={styles.resend} />;

  return (
    <View style={styles.resend}>
      <Text variant="sm" tone="ink3" align="center" tabular>
        {`Send again in 0:${String(left).padStart(2, '0')}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: space.s20, paddingHorizontal: layout.gutter },
  sent: { marginTop: space.s4, marginBottom: space.s24, flexDirection: 'row', alignItems: 'center', gap: space.s12 },
  fill: { flex: 1 },
  message: { minHeight: space.s24, marginTop: space.s16 },
  resend: { minHeight: layout.hit, marginTop: space.s8, justifyContent: 'center', alignSelf: 'center' },
});
