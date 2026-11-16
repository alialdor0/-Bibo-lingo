// شريط الاستماع: يقرأ الطالب النص بصوت الجهاز، مع إيقاف مؤقت وسرعة، ويبلغ الشاشة بالجملة الحالية لتظلّلها وتتبعها.
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useApp } from '../context/AppContext';
import { RATES, createPlayer, hasArabicVoice, ttsAvailable } from '../utils/tts';
import { Card, Chip, Row, Txt } from './UI';

// queue: مصفوفة جمل {text,...}. resetKey: يتغير عند تغيّر المحتوى فيتوقف الصوت. onCurrent(i): فهرس الجملة الحالية أو -1.
// autoplay: رقم يزيد لطلب بدء القراءة تلقائياً بعد تغيّر المحتوى. onFinished: عند انتهاء الطابور.
export default function ListenBar({ queue, resetKey, onCurrent, autoplay = 0, onFinished, canContinue = false }) {
  const { theme, settings, updateSettings } = useApp();
  const rate = settings.ttsRate || 1;
  const [state, setState] = useState('idle'); // idle | playing | paused
  const [voiceOk, setVoiceOk] = useState(true);
  const [reader, setReader] = useState(false);
  const [cont, setCont] = useState(false);
  const player = useRef(null); const qRef = useRef(queue); qRef.current = queue;
  const contRef = useRef(false); contRef.current = cont;
  const pendingAuto = useRef(false);
  const cb = useRef({}); cb.current = { onCurrent, onFinished }; // دائماً أحدث دوال، فلا تبقى قديمة داخل المشغّل

  useEffect(() => {
    hasArabicVoice().then(setVoiceOk);
    AccessibilityInfo.isScreenReaderEnabled().then(setReader).catch(() => {});
    player.current = createPlayer({
      rate,
      onIndex: (i) => { if (cb.current.onCurrent) cb.current.onCurrent(i); },
      onEnd: (err) => {
        setState('idle');
        if (!err && contRef.current && cb.current.onFinished) { pendingAuto.current = true; if (cb.current.onFinished() === false) pendingAuto.current = false; }
      },
    });
    return () => { if (player.current) player.current.stop(); };
  }, []);
  // تغيّر المحتوى (صفحة أخرى مثلاً): نوقف القراءة، وإن كان التتابع مفعلاً نبدأ من جديد عند جاهزية النص.
  useEffect(() => { if (player.current && !pendingAuto.current) { player.current.stop(); setState('idle'); } }, [resetKey]);
  useEffect(() => {
    if (pendingAuto.current && queue.length) { pendingAuto.current = false; player.current.start(queue, 0); setState('playing'); }
  }, [queue, autoplay]);

  if (!ttsAvailable()) return null;
  const play = () => { if (state === 'paused') player.current.resume(); else player.current.start(qRef.current, 0); setState('playing'); };
  const pause = () => { player.current.pause(); setState('paused'); };
  const stop = () => { pendingAuto.current = false; player.current.stop(); setState('idle'); };
  const setRate = (v) => { updateSettings({ ttsRate: v }); if (player.current) player.current.setRate(v); };

  return (
    <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
      <Txt weight="800" accessibilityRole="header">الاستماع</Txt>
      <Row style={{ flexWrap: 'wrap', marginTop: 4 }}>
        {state === 'playing' ? <Chip label="إيقاف مؤقت" active onPress={pause} /> : <Chip label={state === 'paused' ? 'تابع الاستماع' : 'استمع'} active onPress={play} disabled={!queue.length} />}
        {state !== 'idle' ? <Chip label="إيقاف" onPress={stop} /> : null}
      </Row>
      <Row style={{ flexWrap: 'wrap' }}>
        {RATES.map(([l, v]) => <Chip key={l} label={`السرعة: ${l}`} active={rate === v} onPress={() => setRate(v)} />)}
        {canContinue ? <Chip label={cont ? '✓ تابع للصفحة التالية' : 'تابع للصفحة التالية'} active={cont} onPress={() => setCont(!cont)} /> : null}
      </Row>
      {!voiceOk ? <Txt size={13} color={theme.danger}>لم نجد صوتاً عربياً على جهازك. ثبّته من إعدادات الجهاز: إمكانية الوصول، المحتوى المنطوق، الأصوات.</Txt> : null}
      {reader ? <Txt size={13} color={theme.sub}>قارئ الشاشة مفعّل. قد يقاطع صوته القراءة، وهي مصممة لمن لا يستعمل قارئ الشاشة.</Txt> : null}
    </Card>
  );
}
