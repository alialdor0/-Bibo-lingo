import React, { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { pinHash } from '../utils/pin';
import { Btn, Card, Field, Txt } from '../components/UI';

// قفل التطبيق برقم سري من أربعة أرقام.
export default function Lock({ onUnlock }) {
  const { theme, settings } = useApp();
  const [pin, setPin] = useState('');
  const go = () => {
    if (pinHash('app', pin) === settings.appPin) { setPin(''); onUnlock(); } else { setPin(''); Alert.alert('رقم خاطئ', 'تحقق من الرقم السري وأعد المحاولة.'); }
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Txt size={28} weight="800" accessibilityRole="header" style={{ marginTop: 40, marginBottom: 12 }}>التطبيق مقفل</Txt>
        <Field label="الرقم السري" value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry maxLength={4} />
        <Btn title="فتح" disabled={pin.length !== 4} onPress={go} />
        <Btn title="نسيت الرقم؟" kind="outline" onPress={() => Alert.alert('نسيت الرقم', 'لا يمكن استرجاع الرقم السري. يمكنك حذف التطبيق وإعادة تثبيته ثم استعادة بياناتك من نسخة احتياطية احتفظت بها.')} />
      </ScrollView>
    </SafeAreaView>
  );
}
