// شريط الاستماع: بيبو يقرأ النص بصوت الجهاز (بنبرة بيبو ووقفات طبيعية بين الجمل وحركة كلام)، مع إيقاف مؤقت وسرعة، ويبلغ الشاشة بالجملة الحالية لتظلّلها وتتبعها.
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable } from 'react-native';
import { useApp } from '../context/AppContext';
import { DEFAULT_RATE, RATES, applyVoice, createPlayer, hasArabicVoice, pitchOf, ttsAvailable } from '../utils/tts';
import BiboCharacter from './BiboCharacter';
import { Card, Chip, Row, Txt } from './UI';

// queue: مصفوفة جمل {text,...}. resetKey: يتغير عند تغيّر المحتوى فيتوقف الصوت. onCurrent(i): فهرس الجملة الحالية أو -1.
// autoplay: رقم يزيد لطلب بدء القراءة تلقائياً بعد تغيّر المحتوى. onFinished: عند انتهاء الطابور.
export default function ListenBar({ queue, resetKey, onCurrent, autoplay = 0, onFinished, canContinue = false }) {
  const { theme, settings, updateSettings } = useApp();
  const rate = settings.voiceRate || DEFAULT_RATE;
  const [state, setState] = useState('idle'); // idle | playing | paused
  const [voiceOk, setVoiceOk] = useState(true);
  const [reader, setReader] = useState(false);
  const [cont, setCont] = useState(false);
  const [cur, setCur] = useState(-1);
  const [done, setDone] = useState(false);
  const player = useRef(null); const qRef = useRef(queue); qRef.current = queue;
  const contRef = useRef(false); contRef.current = cont;
  const pendingAuto = useRef(false);
  const cb = useRef({}); cb.current = { onCurrent, onFinished }; // دائماً أحدث دوال، فلا تبقى قديمة داخل المشغّل

  useEffect(() => {
    hasArabicVoice().then(setVoiceOk);
    applyVoice(settings.voiceId);
    AccessibilityInfo.isScreenReaderEnabled().then(setReader).catch(() => {});
    player.current = createPlayer({
      rate, pitch: pitchOf(settings.biboPitch), pauseMs: 280,
      onIndex: (i) => { setCur(i); if (cb.current.onCurrent) cb.current.onCurrent(i); },
      onEnd: (err) => {
        setState('idle'); setCur(-1); if (!err) setDone(true);
        if (!err && contRef.current && cb.current.onFinished) { pendingAuto.current = true; if (cb.current.onFinished() === false) pendingAuto.current = false; }
      },
    });
    return () => { if (player.current) player.current.stop(); };
  }, []);
  useEffect(() => { if (player.current) player.current.setPitch(pitchOf(settings.biboPitch)); }, [settings.biboPitch]);
  // تغيّر المحتوى (صفحة أخرى مثلاً): نوقف القراءة، وإن كان التتابع مفعلاً نبدأ من جديد عند جاهزية النص.
  useEffect(() => { if (player.current && !pendingAuto.current) { player.current.stop(); setState('idle'); setCur(-1); setDone(false); } }, [resetKey]);
  useEffect(() => {
    if (pendingAuto.current && queue.length) { pendingAuto.current = false; player.current.start(queue, 0); setState('playing'); }
  }, [queue, autoplay]);

  if (!ttsAvailable()) return null;
  const play = () => { setDone(false); if (state === 'paused') player.current.resume(); else player.current.start(qRef.current, 0); setState('playing'); };
  const pause = () => { player.current.pause(); setState('paused'); };
  const stop = () => { pendingAuto.current = false; player.current.stop(); setState('idle'); };
  // زر السرعة يدور بين السرعات الأربع.
  const cycleRate = () => { const i = RATES.findIndex(([, v]) => v === rate); const nx = RATES[(i + 1) % RATES.length]; updateSettings({ voiceRate: nx[1] }); if (player.current) player.current.setRate(nx[1]); };
  const rateName = (RATES.find(([, v]) => v === rate) || RATES[1])[0];

  const Ctl = ({ label, icon, onPress, flex = 1, primary }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ flex, minHeight: 52, marginHorizontal: 4, borderRadius: 12, borderWidth: 1.5, borderColor: theme.primary, backgroundColor: primary ? theme.primary : theme.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
      <Txt size={18} color={primary ? theme.onPrimary : theme.primary} style={{ textAlign: 'center' }}>{icon}</Txt>
      <Txt size={13} weight="700" color={primary ? theme.onPrimary : theme.text} style={{ textAlign: 'center' }}>{label}</Txt>
    </Pressable>
  );
  return (
    <Card style={{ borderColor: theme.primary, borderWidth: 2 }}>
      <Txt weight="800" accessibilityRole="header" style={{ marginBottom: 6 }}>بيبو يقرأ لك</Txt>
      <BiboCharacter state={state === 'playing' ? 'attention' : done ? 'celebrate' : 'welcome'} talking={state === 'playing'} silent size={60} layout="row" style={{ marginBottom: 8 }}
        message={state === 'playing' ? (cur >= 0 ? `أقرأ لك الآن: الجملة ${cur + 1} من ${queue.length}` : 'أقرأ لك...') : state === 'paused' ? 'توقفت قليلاً. اضغط «تابع» لأكمل.' : done ? 'انتهت هذه الصفحة. أحسنت بالاستماع!' : 'اضغط «استمع» وسأقرأ لك بصوتي.'} />
      <Row style={{ marginHorizontal: -4 }}>
        {state === 'playing' ? <Ctl label="إيقاف مؤقت" icon="⏸" onPress={pause} flex={2} primary /> : <Ctl label={state === 'paused' ? 'تابع' : 'استمع'} icon="▶" onPress={play} flex={2} primary />}
        <Ctl label="إيقاف" icon="⏹" onPress={stop} />
        <Ctl label={`السرعة: ${rateName}`} icon="⏩" onPress={cycleRate} />
      </Row>
      {canContinue ? <Row style={{ marginTop: 8 }}><Chip label={cont ? '✓ تابع للصفحة التالية تلقائياً' : 'تابع للصفحة التالية تلقائياً'} active={cont} onPress={() => setCont(!cont)} /></Row> : null}
      {!voiceOk ? <Txt size={13} color={theme.danger}>لم نجد صوتاً عربياً على جهازك. ثبّته من إعدادات الجهاز: إمكانية الوصول، المحتوى المنطوق، الأصوات.</Txt> : null}
      {reader ? <Txt size={13} color={theme.sub}>قارئ الشاشة مفعّل. قد يقاطع صوته القراءة، وهي مصممة لمن لا يستعمل قارئ الشاشة.</Txt> : null}
    </Card>
  );
}
