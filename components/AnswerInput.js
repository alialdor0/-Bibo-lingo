// حقل إدخال الإجابة للأسئلة المكتوبة (أكمل الفراغ + الإجابة القصيرة + الكتابة).
// - الكيبورد يتغير حسب الإجابة: أرقام للإجابة الرقمية، وحروف للإجابة النصية.
// - التصحيح عادي: خطأ أو صح، وتُقبل الإجابة عند تطابق 80% فأكثر.
// - لا يوجد زر «إظهار الإجابة النموذجية»: بيبو يساعد بدرجات، وكل مساعدة تُخصم من درجة السؤال وتُسجَّل.
// - متوافق مع قارئ الشاشة (VoiceOver / TalkBack): النتيجة وكلام بيبو يُقرآن تلقائياً.
//
// الاستعمال داخل شاشة السؤال:
//   <AnswerInput
//     key={q.id}
//     question={q}
//     summary={chapter.summary}          // اختياري: لمساعدة «ذكّرني من الملخص»
//     onResult={(r) => record(q, r)}     // r = { ok, status, score, attempts, helps, penalty, scoreFactor, filledByBibo }
//   />
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { gradeAnswer, inputPropsFor } from '../data/answerCheck';
import { availableHelps, biboReaction, canFill, runHelp, totalPenalty } from '../data/biboHelp';

const COLORS = { ok: '#15803D', bad: '#B91C1C', close: '#B45309', ink: '#1F2937', line: '#9CA3AF', bibo: '#0E7490', soft: '#ECFEFF' };

const announce = (msg) => {
  try { AccessibilityInfo.announceForAccessibility(msg); } catch (e) { /* لا شيء */ }
};

export default function AnswerInput({ question: q, summary, onResult, disabled = false }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState(null); // null | correct | close | wrong | empty
  const [attempts, setAttempts] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [used, setUsed] = useState([]); // أنواع المساعدات المستعملة (تُخصم)
  const [seed, setSeed] = useState(0);
  const [bibo, setBibo] = useState(null); // { text, spoken }
  const [menu, setMenu] = useState(false);
  const [locked, setLocked] = useState(false);
  const [filled, setFilled] = useState(false);
  const inputRef = useRef(null);

  // عند تغيّر السؤال نعيد كل شيء إلى البداية
  useEffect(() => {
    setText(''); setStatus(null); setAttempts(0); setWrongCount(0); setUsed([]); setSeed(0);
    setBibo(null); setMenu(false); setLocked(false); setFilled(false);
  }, [q && q.id]);

  const props = useMemo(() => inputPropsFor(q), [q]);
  const ctx = { summary, used, seed };
  const helps = useMemo(() => availableHelps(q, ctx), [q, summary, used, seed]);

  const finish = (ok, st, score, usedNow, wasFilled, tries) => {
    setLocked(true);
    const penalty = totalPenalty(usedNow);
    onResult && onResult({
      ok, status: st, score, attempts: tries, helps: usedNow, penalty,
      scoreFactor: ok ? Math.max(0, 1 - penalty) : 0, filledByBibo: wasFilled,
    });
  };

  const check = () => {
    if (locked || disabled) return;
    const r = gradeAnswer(q, text);
    const tries = attempts + (r.status === 'empty' ? 0 : 1);
    setStatus(r.status);
    const msg = biboReaction(r.status, q, seed + tries);
    setBibo({ text: msg, spoken: msg });
    setSeed((s) => s + 1);
    if (r.status === 'empty') { announce(msg); return; }
    setAttempts(tries);
    if (r.ok) {
      announce('صح. ' + msg);
      finish(true, 'correct', r.score, used, false, tries);
    } else {
      setWrongCount((w) => w + 1);
      announce('خطأ. ' + msg);
    }
  };

  const useHelp = (kind) => {
    const h = runHelp(kind, q, { summary, used, seed });
    setSeed((s) => s + 1);
    setBibo({ text: h.text, spoken: h.spoken });
    setMenu(false);
    announce(h.spoken);
    if (kind === 'cheer') return; // التشجيع مجاني ولا يُسجَّل
    const usedNow = used.includes(kind) ? used : [...used, kind];
    setUsed(usedNow);
    if (kind === 'fill' && h.reveal) {
      setText(String(h.reveal));
      setFilled(true);
      setStatus('correct');
      finish(true, 'correct', 1, usedNow, true, attempts);
    }
  };

  const verdict = status === 'correct' ? 'صح ✓' : status === 'close' || status === 'wrong' ? 'خطأ ✗' : null;
  const verdictColor = status === 'correct' ? COLORS.ok : status === 'close' ? COLORS.close : COLORS.bad;
  const penaltyNow = Math.round(totalPenalty(used) * 100);

  return (
    <View style={styles.wrap}>
      <TextInput
        ref={inputRef}
        value={text}
        onChangeText={(v) => { setText(v); if (status && status !== 'correct') setStatus(null); }}
        editable={!locked && !disabled}
        placeholder="اكتب إجابتك هنا"
        placeholderTextColor={COLORS.line}
        onSubmitEditing={check}
        accessibilityLabel="حقل الإجابة"
        style={[styles.input, props.multiline && styles.multiline, { textAlign: props.textAlign, writingDirection: props.writingDirection }]}
        {...props}
      />

      {verdict ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.verdict, { color: verdictColor }]}
        >
          {verdict}
        </Text>
      ) : null}

      {!locked ? (
        <Pressable
          onPress={check}
          accessibilityRole="button"
          accessibilityLabel="تحقق من الإجابة"
          style={({ pressed }) => [styles.btn, styles.primary, pressed && styles.pressed]}
        >
          <Text style={styles.btnText}>تحقق</Text>
        </Pressable>
      ) : null}

      {bibo ? (
        <View style={styles.bubble} accessible accessibilityLabel={`بيبو يقول: ${bibo.spoken}`} accessibilityLiveRegion="polite">
          <Text style={styles.biboName}>بيبو</Text>
          <Text style={styles.biboText}>{bibo.text}</Text>
        </View>
      ) : null}

      {!locked ? (
        <View>
          <Pressable
            onPress={() => setMenu((m) => !m)}
            accessibilityRole="button"
            accessibilityState={{ expanded: menu }}
            accessibilityLabel={menu ? 'إخفاء مساعدات بيبو' : 'ساعدني يا بيبو'}
            style={({ pressed }) => [styles.btn, styles.ghost, pressed && styles.pressed]}
          >
            <Text style={styles.ghostText}>{menu ? 'إخفاء المساعدة' : 'ساعدني يا بيبو'}</Text>
          </Pressable>

          {menu ? (
            <View style={styles.menu}>
              {helps.map((h) => (
                <Pressable
                  key={h.kind}
                  onPress={() => useHelp(h.kind)}
                  accessibilityRole="button"
                  accessibilityLabel={h.cost > 0 ? `${h.label}، تخصم ${Math.round(h.cost * 100)} بالمئة من درجة السؤال` : `${h.label}، مجانية`}
                  style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                >
                  <Text style={styles.chipText}>
                    {h.label}{h.cost > 0 ? `  (−${Math.round(h.cost * 100)}%)` : ''}
                  </Text>
                </Pressable>
              ))}
              {canFill(wrongCount) ? (
                <Pressable
                  onPress={() => useHelp('fill')}
                  accessibilityRole="button"
                  accessibilityLabel="أكمل الجواب معي، تخصم ستين بالمئة من درجة السؤال وتُسجَّل عليك"
                  style={({ pressed }) => [styles.chip, styles.chipWarn, pressed && styles.pressed]}
                >
                  <Text style={styles.chipText}>أكمل الجواب معي  (−60%)</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          {penaltyNow > 0 ? <Text style={styles.note}>المساعدات المستعملة تخصم {penaltyNow}% من درجة هذا السؤال.</Text> : null}
        </View>
      ) : filled ? (
        <Text style={styles.note}>أكمل بيبو الجواب معك، وخُصمت المساعدة من درجة السؤال.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  input: {
    minHeight: 52, borderWidth: 1.5, borderColor: COLORS.line, borderRadius: 12, paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10, fontSize: 18, color: COLORS.ink, backgroundColor: '#FFFFFF',
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  verdict: { fontSize: 22, fontWeight: '700', textAlign: 'center' },
  btn: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primary: { backgroundColor: COLORS.ok },
  btnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  ghost: { borderWidth: 1.5, borderColor: COLORS.bibo, backgroundColor: COLORS.soft },
  ghostText: { color: COLORS.bibo, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.7 },
  bubble: { backgroundColor: COLORS.soft, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: COLORS.bibo },
  biboName: { color: COLORS.bibo, fontWeight: '700', marginBottom: 4, textAlign: 'right' },
  biboText: { color: COLORS.ink, fontSize: 16, lineHeight: 24, textAlign: 'right' },
  menu: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 22, borderWidth: 1, borderColor: COLORS.bibo, backgroundColor: '#FFFFFF' },
  chipWarn: { borderColor: COLORS.close },
  chipText: { color: COLORS.ink, fontSize: 15 },
  note: { color: '#4B5563', fontSize: 14, textAlign: 'right', marginTop: 6 },
});
