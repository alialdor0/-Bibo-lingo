// طلب رقم سري مع حماية من التخمين (5 محاولات حرة ثم تعليق يتضاعف). المحاولات تُحفظ فلا يصفّرها إغلاق التطبيق.
import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { FREE_TRIES, lockRemainingMs, nextFail } from '../utils/pin';
import { loadJSON, saveJSON } from '../utils/storage';
import { Btn, Card, Field, H, Txt } from './UI';

export default function PinPrompt({ title, hint, failKey, verify, onSuccess, onCancel, onForgot }) {
  const { theme } = useApp();
  const [pin, setPin] = useState('');
  const [st, setSt] = useState(null);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => { let on = true; loadJSON(failKey, null).then((v) => { if (on) { setSt(v); setReady(true); } }); return () => { on = false; }; }, [failKey]);
  const left = lockRemainingMs(st, now);
  useEffect(() => {
    if (left <= 0) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [left > 0]);
  const msg = (ms) => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.ceil(s / 60)} دقيقة` : `${s} ثانية`; };

  const go = () => {
    const t = Date.now();
    if (lockRemainingMs(st, t) > 0) return;
    if (verify(pin)) { setPin(''); saveJSON(failKey, { n: 0, until: 0 }); onSuccess(); return; }
    const nx = nextFail(st, t); setSt(nx); setNow(t); setPin(''); saveJSON(failKey, nx);
    const wait = lockRemainingMs(nx, t);
    Alert.alert('رقم خاطئ', wait > 0 ? `تعذّر الدخول مؤقتاً. حاول بعد ${msg(wait)}.` : `تحقق من الرقم وأعد المحاولة. المحاولات المتبقية قبل التعليق المؤقت: ${Math.max(0, FREE_TRIES - nx.n)}.`);
  };

  return (
    <View>
      <H size={26} style={{ marginTop: 24 }}>{title}</H>
      {hint ? <Txt color={theme.sub} style={{ marginBottom: 12 }}>{hint}</Txt> : null}
      {left > 0 ? <Card><Txt weight="700" color={theme.danger} accessibilityLiveRegion="polite">{`محاولات خاطئة كثيرة. حاول بعد ${msg(left)}.`}</Txt></Card> : null}
      <Field label="الرقم السري" value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry maxLength={4} />
      <Btn title="دخول" disabled={!ready || left > 0 || pin.length !== 4} onPress={go} />
      {onForgot ? <Btn title="نسيت الرقم؟" kind="outline" onPress={onForgot} /> : null}
      <Btn title="رجوع" kind="outline" onPress={onCancel} />
    </View>
  );
}
