import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Alert, Pressable, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Btn, Card, Chip, Field, Pill, Row, Txt } from './UI';
import { levelOf } from '../utils/qlevel';
import { assignMatch, groupLabel, matchGroups } from '../utils/matchUi';
import AnswerBlock from './AnswerBlock';
import BiboCharacter from './BiboCharacter';
import { speakNow } from '../utils/speak';
import { FILL_PENALTY, HINT_COST, hintsExhausted, penaltyOf, writingHintStep } from '../utils/hints';
import { PRACTICE_PASS, isComplete, qTitle, shuffledIndices, taskOf, typeLabel } from '../utils/exam';
import { lookupQ } from '../utils/qindex';
import { mergeNotes } from '../utils/notes';
import { DEFAULT_RATE, speakOnce, stopSpeaking, ttsAvailable } from '../utils/tts';
import { AUTO_PASS, answerHint, answerKeyboard, checkCopy, checkOwn, copyAccuracy, isLatin, isNumericAnswer, judgeAnswer, minWords, wordsOf } from '../utils/arabic';
import { writtenFeedback } from '../utils/biboSays';
import { guideInstruction, lockedIds } from '../utils/assemble';
import { groupDigits } from '../utils/numfmt';

// read: عند الضغط تُقرأ الإجابة المختارة وحدها (بصوت قارئ الشاشة إن كان مفعلاً، وإلا بالقراءة الصوتية)، ويمكن إيقافها من الإعدادات.
function Opt({ label, selected, onPress, disabled, read }) {
  const { theme, settings } = useApp();
  const press = () => {
    if (onPress) onPress();
    if (read && settings.readAnswers !== false) speakNow(label, settings.voiceRate || DEFAULT_RATE);
  };
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled} onPress={onPress ? press : undefined}
      style={{ borderWidth: 1.5, borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primary : theme.card, borderRadius: 12, padding: 14, marginBottom: 10, opacity: disabled ? 0.45 : 1 }}>
      <Txt color={selected ? theme.onPrimary : theme.text} weight={selected ? '700' : '400'}>{label}</Txt>
    </Pressable>
  );
}

const Fill = ({ q, answer, onChange }) => {
  const kb = answerKeyboard(q.answer, q.accepted || []);
  const numeric = kb !== 'default';
  return <Field label={numeric ? 'اكتب الرقم' : 'إجابتك'} value={answer || ''} onChangeText={onChange} placeholder={numeric ? 'اكتب الرقم' : 'اكتب الإجابة'}
    keyboardType={kb} latin={numeric ? false : isLatin(q.answer)} autoCapitalize="none" accessibilityHint={answerHint(q.answer, q.accepted || [])} />;
};

const TF = ({ answer, onChange }) => (
  <View>
    <Opt read label="صح" selected={answer === true} onPress={() => onChange(true)} />
    <Opt read label="خطأ" selected={answer === false} onPress={() => onChange(false)} />
  </View>
);

function Choice({ q, answer, onChange, eliminated }) {
  const order = useMemo(() => shuffledIndices(q.options.length, q.id), [q.id]);
  const out = eliminated || [];
  return <View>{order.map((i) => (out.includes(i)
    ? <Opt key={i} disabled label={`${q.options[i]} (استبعده بيبو)`} />
    : <Opt read key={i} label={q.options[i]} selected={answer === i} onPress={() => onChange(i)} />))}</View>;
}

function Order({ q, answer, onChange }) {
  const { theme } = useApp();
  const shown = useMemo(() => shuffledIndices(q.items.length, q.id), [q.id]);
  const chosen = answer || [];
  return (
    <View>
      <Txt weight="700" style={{ marginBottom: 8 }}>ترتيبك</Txt>
      {chosen.length === 0
        ? <Txt color={theme.sub} style={{ marginBottom: 8 }}>اضغط العناصر بالترتيب الصحيح. اضغط عنصراً مرتباً لإزالته.</Txt>
        : chosen.map((i, n) => <Opt read key={i} selected label={`${n + 1}. ${q.items[i]}`} onPress={() => onChange(chosen.filter((x) => x !== i))} />)}
      <Txt weight="700" style={{ marginTop: 10, marginBottom: 8 }}>العناصر</Txt>
      {shown.filter((i) => !chosen.includes(i)).map((i) => <Opt read key={i} label={q.items[i]} onPress={() => onChange([...chosen, i])} />)}
    </View>
  );
}

// تركيب: جملة مفرّقة أو حروف كلمة أو أرقام عدد. لا كتابة: يضغط الطالب القطع بالترتيب، ويضغط القطعة المرتبة ليعيدها.
// القطع التي كشفها بيبو (revealed) تثبت في أول الجواب ولا تُزال. الجواب المخزَّن مصفوفة معرّفات القطع.
function Assemble({ q, answer, onChange, revealed }) {
  const { theme } = useApp();
  const picked = Array.isArray(answer) ? answer : [];
  const lock = useMemo(() => lockedIds(q, revealed || 0), [q.id, revealed]);
  useEffect(() => {
    if (!lock.length) return;
    const want = [...lock, ...picked.filter((id) => !lock.includes(id))];
    if (want.length !== picked.length || want.some((v, i) => v !== picked[i])) onChange(want);
  }, [lock]);
  const text = (id) => (q.pool.find((x) => x.id === id) || {}).t;
  // الأعداد والكلمات الإنكليزية تُرتَّب من اليسار إلى اليمين، والكلمات العربية من اليمين إلى اليسار. نحدد الاتجاه صراحةً
  // بدل الاعتماد على row/row-reverse لأنهما تنعكسان تلقائياً على الهاتف الذي لغته عربية (فكانت 73 تظهر 37).
  const ltr = q.mode === 'digits' || !q.parts.some((x) => /[\u0600-\u06FF]/.test(String(x)));
  const dir = { direction: ltr ? 'ltr' : 'rtl', flexDirection: 'row', flexWrap: 'wrap' };
  const built = q.mode === 'digits' ? picked.map(text).join('') : '';
  const left = q.pool.filter((x) => !picked.includes(x.id));
  return (
    <View>
      <BiboCharacter state="thinking" silent size={48} layout="row" message={guideInstruction(q)} />
      <Txt weight="700" style={{ marginTop: 8, marginBottom: 6 }}>{q.mode === 'words' ? 'جملتك' : q.mode === 'digits' ? 'عددك' : 'كلمتك'}</Txt>
      <View style={[{ minHeight: 58, padding: 6, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center' }, dir]}>
        {picked.length === 0 ? <Txt size={14}>اضغط على القطع بالترتيب…</Txt> : null}
        {picked.map((id) => (lock.includes(id)
          ? <Chip key={id} active label={text(id)} a11yLabel={`${text(id)} (وضعه بيبو)`} />
          : <Chip key={id} active label={text(id)} a11yLabel={`${text(id)}. اضغط لإزالته`} onPress={() => onChange(picked.filter((x) => x !== id))} />))}
      </View>
      {built ? <Txt size={22} weight="800" color={theme.primary} style={{ marginTop: 6 }} accessibilityLabel={`عددك الآن ${built}`}>{groupDigits(built)}</Txt> : null}
      <Txt weight="700" style={{ marginTop: 12, marginBottom: 6 }}>القطع</Txt>
      <View style={dir}>
        {left.map((x) => <Chip key={x.id} label={x.t} onPress={() => onChange([...picked, x.id])} />)}
      </View>
      {picked.length > lock.length ? <Row><Chip label="مسح" onPress={() => onChange([...lock])} /></Row> : null}
    </View>
  );
}

function Match({ q, answer, onChange }) {
  const { theme } = useApp();
  const [sel, setSel] = useState(null);
  // الخيار المتكرر نصاً يظهر مرة واحدة ويُستعمل بقدر تكراره (انظر utils/matchUi.js)
  const groups = useMemo(() => matchGroups(q.pairs, shuffledIndices(q.pairs.length, q.id)), [q.id]);
  const a = answer || {};
  const assign = (g) => {
    if (sel === null) return;
    onChange(assignMatch(q.pairs, a, sel, g));
    setSel(null);
  };
  return (
    <View>
      <Txt weight="700" style={{ marginBottom: 8 }}>اختر عنصراً ثم اختر ما يناسبه</Txt>
      {q.pairs.map((p, i) => (
        <Opt read key={i} selected={sel === i} label={a[i] !== undefined ? `${p[0]} ← ${q.pairs[a[i]][1]}` : p[0]} onPress={() => setSel(sel === i ? null : i)} />
      ))}
      <Txt weight="700" color={theme.text} style={{ marginTop: 10, marginBottom: 8 }}>الخيارات</Txt>
      {groups.some((g) => g.cap > 1) ? <Txt size={13} color={theme.sub} style={{ marginBottom: 6 }}>بعض الخيارات تنطبق على أكثر من عنصر، فتُستعمل أكثر من مرة. كتبنا بجانب كل منها كم بقي.</Txt> : null}
      {groups.map((g) => <Opt read key={g.rep} label={groupLabel(q.pairs, a, g)} disabled={sel === null} onPress={() => assign(g)} />)}
    </View>
  );
}

// مؤشر الكلمات: أخضر للكلمة الصحيحة وأحمر للخاطئة، مع رمز ✓ أو ✗ لمن لا يميز الألوان.
function Marks({ items, own }) {
  const { theme } = useApp();
  if (!items.length) return null;
  const ok = items.filter((x) => x.s === 'ok').length;
  const bad = items.filter((x) => x.s === 'bad').length;
  const label = `كلمات صحيحة ${ok}، وكلمات خاطئة ${bad}`;
  return (
    <View style={{ marginVertical: 8 }} accessible accessibilityLabel={label}>
      <Txt>
        {items.map((x, i) => (
          <Text key={i} style={{ color: x.s === 'ok' ? theme.primary : x.s === 'bad' ? theme.danger : theme.sub, fontWeight: '700' }}>
            {`${x.s === 'ok' ? '✓' : x.s === 'bad' ? '✗' : '…'} ${x.w}   `}
          </Text>
        ))}
      </Txt>
      <Txt size={14} color={theme.sub}>{own ? `${label}. الأخضر: كلمة وردت في الإجابة النموذجية، والأحمر: لم ترد فيها، وقد تكون صحيحة بصياغة أخرى.` : label}</Txt>
    </View>
  );
}

// حفظ الإجابة النموذجية كبطاقة سؤال وجواب في مفكرتي لمراجعتها لاحقاً.
function SaveCard({ q, model }) {
  const { gradeId, progress, updateProgress } = useApp();
  const notes = (progress[gradeId] && progress[gradeId].notes) || [];
  const key = `qcard:${q.id}`;
  const has = notes.some((n) => n.key === key);
  const save = () => {
    const h = lookupQ(gradeId, q.id);
    updateProgress(gradeId, { notes: mergeNotes(notes, [{ kind: 'card', key, title: qTitle(q), body: model, subject: h ? h.subject : undefined, link: h && h.ch ? { bookId: h.book.id, chapterId: h.ch.id, label: h.ch.title } : undefined }]) });
  };
  return <Opt label={has ? '✓ محفوظة في مفكرتي كبطاقة' : 'احفظها في مفكرتي كبطاقة للمراجعة'} selected={has} onPress={has ? undefined : save} />;
}

// كتلة الكتابة بحقل واحد: يكتب الطالب إجابته، وعند 3 كلمات يطلب النموذج، فيظهر النموذج ويُفرَّغ الحقل نفسه
// لينقل الطالب الإجابة النموذجية إليه (تمرين غير مباشر)، ثم يقيّم إجابته الأولى. الأسئلة الحرة لا تُنقل.
// قبل ظهور النموذج يستطيع الطالب الاستعانة بتلميح (الكلمة التالية تُكتب في الحقل عنه، ويُخصم 10٪)،
// أو تعبئة الإجابة كاملة (يُخصم 50٪ من درجة السؤال)، ويُسجَّل ذلك عليه ويظهر في نتيجته.
function Writing({ q, model, answer, onChange, free, label, need }) {
  const { theme } = useApp();
  const a = answer || {};
  const [said, setSaid] = useState('');
  const shown = !!a.shown;
  const filled = !!a.filled;
  const typedWords = wordsOf(shown ? a.orig : a.text).length;
  const ready = typedWords >= need;
  const acc = copyAccuracy(a.text, model);
  const passed = shown && (free || filled || acc >= PRACTICE_PASS);
  const pct = Math.round(penaltyOf(a) * 100);
  const canAssist = !free && !shown;
  const reveal = () => onChange({ ...a, shown: true, orig: a.text || '', text: free ? a.text : '' });
  const hint = () => {
    const st = writingHintStep(q, a.text, model, a.hints || 0);
    if (!st) return;
    const hints = (a.hints || 0) + 1;
    const pct2 = Math.round(penaltyOf({ hints }) * 100);
    onChange({ ...a, text: st.kind === 'word' ? st.text : (a.text || ''), hints });
    setSaid(`${st.line} خُصم حتى الآن ${pct2}٪ من درجة السؤال.`);
    try { AccessibilityInfo.announceForAccessibility(`بيبو: ${st.line} الخصم الحالي ${pct2} بالمئة`); } catch (e) {}
  };
  const fill = () => Alert.alert('بيبو يسألك', `هل تريدني أن أكتب لك الإجابة؟ ستُكتب الإجابة النموذجية في الحقل، ويُخصم ${Math.round(FILL_PENALTY * 100)}٪ من درجة هذا السؤال، ويُسجَّل ذلك في نتيجتك. هل تريد المتابعة؟`, [
    { text: 'إلغاء', style: 'cancel' },
    { text: 'نعم، اكتبها', style: 'destructive', onPress: () => onChange({ ...a, text: model, orig: model, shown: true, filled: true, rate: 1 }) },
  ]);
  return (
    <View>
      {shown ? (
        <Card>
          <AnswerBlock q={q} title="الإجابة النموذجية" text={model} />
          {!free && !filled ? <Txt color={theme.sub} style={{ marginTop: 4 }}>انقل الإجابة النموذجية إلى الحقل أدناه.</Txt> : null}
        </Card>
      ) : null}
      <Field label={shown && !free ? 'الإجابة النموذجية في الحقل' : label} value={a.text || ''} multiline latin={isLatin(model)} accessibilityHint={answerHint(model)}
        placeholder={shown && !free ? 'اكتب الإجابة النموذجية هنا' : 'اكتب إجابتك هنا'} onChangeText={(text) => onChange({ ...a, text })} />
      {filled || a.hints ? (
        <View accessible accessibilityLiveRegion="polite">
          <Txt size={14} weight="700" color={theme.danger}>{filled ? `سُجّلت تعبئة الإجابة. خُصم ${pct}٪ من درجة هذا السؤال.` : `استعنت بـ ${a.hints} من التلميحات. الخصم من درجة هذا السؤال: ${pct}٪.`}</Txt>
        </View>
      ) : null}
      {!shown ? (
        <View>
          {free ? <Txt size={14} color={theme.sub}>{`عدد كلماتك: ${wordsOf(a.text).length}`}</Txt> : <Marks items={checkOwn(a.text, model)} own />}
          <Btn title="أظهر الإجابة النموذجية" disabled={!ready} onPress={reveal} />
          {!ready ? <Txt size={14} color={theme.sub} style={{ marginTop: 6 }}>{`اكتب ${need} ${need > 2 && need <= 10 ? 'كلمات' : 'كلمة'} على الأقل لتظهر الإجابة النموذجية. كتبت ${typedWords}.`}</Txt> : null}
          {canAssist ? (
            <View style={{ marginTop: 6 }}>
              <BiboCharacter key={a.hints || 0} state={a.hints ? 'idea' : 'thinking'} silent={!a.hints} size={52} layout="row"
                message={said || `فكّر واكتب ما تعرفه. وإن احتجت فاسألني، لكن كل تلميح يخصم ${Math.round(HINT_COST * 100)}٪ من درجة السؤال.`} />
              <Btn title={`اسأل بيبو عن تلميح (خصم ${Math.round(HINT_COST * 100)}٪)`} kind="outline" disabled={hintsExhausted(a.text, model)} onPress={hint} />
              <Btn title={`اطلب من بيبو كتابة الإجابة كاملة (خصم ${Math.round(FILL_PENALTY * 100)}٪)`} kind="outline" onPress={fill} />
              <Txt size={13} color={theme.sub}>{`يبدأ بيبو بالإرشاد (أين تبحث، ثم أول حرف) قبل أن يعطيك الكلمة. لا يزيد الخصم عن ${Math.round(FILL_PENALTY * 100)}٪ مهما كثرت المساعدة.`}</Txt>
            </View>
          ) : null}
        </View>
      ) : free ? null : (
        <View>
          <Marks items={checkCopy(a.text, model)} />
          <View accessible accessibilityLiveRegion="polite">
            <Txt weight="700" color={passed ? theme.primary : theme.sub}>{`دقتك ${Math.round(acc * 100)}٪. ${passed ? 'أحسنت، تمرّنت على الإجابة.' : `تحتاج إلى ${Math.round(PRACTICE_PASS * 100)}٪ لتنتقل.`}`}</Txt>
          </View>
        </View>
      )}
      {passed ? (
        <View>
          {filled ? null : (
            <View>
              <Txt weight="700" style={{ marginVertical: 8 }}>قيّم إجابتك الأولى بصدق لتنتقل إلى السؤال التالي</Txt>
              <Opt label="إجابتي صحيحة" selected={a.rate === 1} onPress={() => onChange({ ...a, rate: 1 })} />
              <Opt label="إجابتي ناقصة" selected={a.rate === 0.5} onPress={() => onChange({ ...a, rate: 0.5 })} />
              <Opt label="إجابتي خاطئة" selected={a.rate === 0} onPress={() => onChange({ ...a, rate: 0 })} />
            </View>
          )}
          <SaveCard q={q} model={model} />
        </View>
      ) : null}
    </View>
  );
}

// كتابة إجابة تُصحَّح تلقائياً: الحقل رقمي إن كان الجواب رقماً وإلا حقل كتابة. يكتب الطالب ثم «أرسل إجابتي»،
// فتُعدّ صحيحة إذا طابقت النموذج 80٪ فأكثر، ويظهر النموذج وشرحه وتعليق بيبو. قبل الإرسال يستطيع الطالب أن يسأل بيبو عن تلميح
// (10٪ لكل تلميح) أو أن يطلب منه كتابة الإجابة (50٪). في الاختبار الموقّت (defer) تُحفظ الإجابة دون إظهار النتيجة، ولا مساعدة.
function WritingAuto({ q, model, answer, onChange, label, defer }) {
  const { theme } = useApp();
  const a = answer || {};
  const [said, setSaid] = useState('');
  const submitted = !!a.submitted;
  const filled = !!a.filled;
  const numeric = isNumericAnswer(model);
  const pct = Math.round(penaltyOf(a) * 100);
  const empty = !String(a.text || '').trim();
  const j = submitted ? judgeAnswer(a.orig !== undefined ? a.orig : a.text, model) : null;
  const send = () => {
    const r = judgeAnswer(a.text, model);
    onChange({ ...a, submitted: true, shown: true, orig: a.text || '', rate: r.pass ? 1 : 0, auto: Math.round(r.similarity * 100) });
  };
  const hint = () => {
    const st = writingHintStep(q, a.text, model, a.hints || 0);
    if (!st) return;
    const hints = (a.hints || 0) + 1;
    const pct2 = Math.round(penaltyOf({ hints }) * 100);
    onChange({ ...a, text: st.kind === 'word' ? st.text : (a.text || ''), hints });
    setSaid(`${st.line} خُصم حتى الآن ${pct2}٪ من درجة السؤال.`);
    try { AccessibilityInfo.announceForAccessibility(`بيبو: ${st.line} الخصم الحالي ${pct2} بالمئة`); } catch (e) {}
  };
  const fill = () => Alert.alert('بيبو يسألك', `هل تريدني أن أكتب لك الإجابة؟ ستُكتب الإجابة النموذجية ويُخصم ${Math.round(FILL_PENALTY * 100)}٪ من درجة هذا السؤال، ويُسجَّل ذلك في نتيجتك.`, [
    { text: 'إلغاء', style: 'cancel' },
    { text: 'نعم، اكتبها', style: 'destructive', onPress: () => onChange({ ...a, text: model, orig: model, shown: true, submitted: true, filled: true, rate: 1, auto: 100 }) },
  ]);
  const exhausted = numeric ? !writingHintStep(q, a.text, model, a.hints || 0) : hintsExhausted(a.text, model);

  return (
    <View>
      <Field label={label} value={a.text || ''} multiline={!numeric} editable={!submitted} keyboardType={numeric ? answerKeyboard(model) : 'default'}
        latin={numeric ? false : isLatin(model)} placeholder={numeric ? 'اكتب الرقم' : 'اكتب إجابتك هنا'} accessibilityHint={answerHint(model)} onChangeText={(text) => onChange({ ...a, text })} />
      {filled || a.hints ? (
        <View accessible accessibilityLiveRegion="polite">
          <Txt size={14} weight="700" color={theme.danger}>{filled ? `كتب بيبو الإجابة بطلبك. خُصم ${pct}٪ من درجة هذا السؤال.` : `استعنت بـ ${a.hints} من التلميحات. الخصم من درجة هذا السؤال: ${pct}٪.`}</Txt>
        </View>
      ) : null}
      {!submitted ? (
        <View>
          <Btn title="أرسل إجابتي" disabled={empty} onPress={send} />
          {!defer ? (
            <View style={{ marginTop: 6 }}>
              <BiboCharacter key={a.hints || 0} state={a.hints ? 'idea' : 'thinking'} silent={!a.hints} size={52} layout="row"
                message={said || `اكتب ما تعرفه ثم أرسل إجابتك. وإن احتجت فاسألني، لكن كل تلميح يخصم ${Math.round(HINT_COST * 100)}٪ من درجة السؤال.`} />
              <Btn title={`اسأل بيبو عن تلميح (خصم ${Math.round(HINT_COST * 100)}٪)`} kind="outline" disabled={exhausted} onPress={hint} />
              <Btn title={`اطلب من بيبو كتابة الإجابة (خصم ${Math.round(FILL_PENALTY * 100)}٪)`} kind="outline" onPress={fill} />
              <Txt size={13} color={theme.sub}>{`تُصحَّح إجابتك تلقائياً: تُعدّ صحيحة إذا طابقت الإجابة النموذجية ${Math.round(AUTO_PASS * 100)}٪ فأكثر. لا يزيد الخصم عن ${Math.round(FILL_PENALTY * 100)}٪.`}</Txt>
            </View>
          ) : null}
        </View>
      ) : defer ? (
        <Card><Txt weight="700">تم حفظ إجابتك. تظهر النتيجة والإجابة النموذجية بعد تسليم الاختبار.</Txt></Card>
      ) : (
        <View>
          <Card style={{ borderColor: j.pass ? theme.primary : theme.danger, borderWidth: 2 }}>
            <View accessible accessibilityLiveRegion="polite">
              <Txt size={20} weight="800" color={j.pass ? theme.primary : theme.danger}>{j.pass ? '✓ صح' : '✗ خطأ'}</Txt>
            </View>
            <BiboCharacter state={j.pass ? 'celebrate' : 'encourage'} silent size={52} layout="row" style={{ marginTop: 6 }}
              message={filled ? `كتبتُ لك الإجابة بطلبك، وخُصم ${pct}٪ من درجة السؤال.` : writtenFeedback({ pass: j.pass, similarity: j.similarity, missing: j.missing, pageRef: q.pageRef, helps: a.hints || 0, model, kind: j.kind, threshold: j.threshold, seed: q.id })} />
            <AnswerBlock q={q} title="الإجابة النموذجية" text={model} style={{ marginTop: 8 }} />
          </Card>
          <SaveCard q={q} model={model} />
        </View>
      )}
    </View>
  );
}

function Self({ q, answer, onChange, defer }) {
  if (!q.free) return <WritingAuto q={q} model={q.model} answer={answer} onChange={onChange} label="إجابتك" defer={defer} />;
  return <Writing q={q} model={q.model} answer={answer} onChange={onChange} free label="إجابتك" need={q.min || minWords(q.model)} />;
}

function TFX({ q, answer, onChange, defer }) {
  const a = answer || {};
  const needFix = a.v === false && !q.answer;
  return (
    <View>
      <Opt read label="صح" selected={a.v === true} disabled={!!a.submitted} onPress={() => onChange({ ...a, v: true })} />
      <Opt read label="خطأ" selected={a.v === false} disabled={!!a.submitted} onPress={() => onChange({ ...a, v: false })} />
      {needFix ? <WritingAuto q={q} model={q.fix} answer={a} onChange={onChange} label="اكتب الصواب" defer={defer} /> : null}
    </View>
  );
}

// أجب عن (ن) فقط من عدة فقرات.
function Pick({ q, answer, onChange, defer }) {
  const { theme } = useApp();
  const a = answer || {};
  const done = q.items.filter((it) => isComplete(it, a[it.id])).length;
  return (
    <View>
      <Txt color={theme.sub} style={{ marginBottom: 10 }}>{`أجب عن ${q.need} فقط من ${q.items.length}. أجبت عن ${done}.`}</Txt>
      {q.items.map((it, i) => {
        const Body = BODY[it.type];
        return (
          <View key={it.id} style={{ marginBottom: 18 }}>
            <Txt size={14} color={theme.sub} style={{ marginBottom: 4 }}>{typeLabel(it)}</Txt>
            <Txt size={18} weight="700" style={{ marginBottom: 10 }}>{`${i + 1}) ${qTitle(it)}`}</Txt>
            <Body q={it} answer={a[it.id]} defer={defer} onChange={(v) => onChange({ ...a, [it.id]: v })} />
          </View>
        );
      })}
    </View>
  );
}

const BODY = { fill: Fill, tf: TF, def: Choice, mcq: Choice, order: Order, match: Match, self: Self, tfx: TFX, pick: Pick, assemble: Assemble };

// نص السؤال للقراءة: السؤال وحده دون الخيارات ودون الإجابة.
const spokenText = (q) => qTitle(q);

export default function Question({ q, answer, onChange, eliminated, defer, revealed }) {
  const { theme, settings } = useApp();
  const Body = BODY[q.type];
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = ttsAvailable();
  // تلميحات السؤال المكتوبة يدوياً (q.hints): تظهر واحداً بعد آخر قبل الإجابة، ولا تظهر في الاختبار الموقّت ولا في السؤال الكتابي (له تلميحات بيبو).
  const [hn, setHn] = useState(0);
  useEffect(() => { setHn(0); }, [q.id]);
  const hints = Array.isArray(q.hints) && q.type !== 'self' && !defer && !revealed ? q.hints : [];
  useEffect(() => () => stopSpeaking(), [q.id]);
  const toggleSpeak = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    if (speakOnce(spokenText(q), settings.voiceRate || DEFAULT_RATE, () => setSpeaking(false))) setSpeaking(true);
  };
  return (
    <View>
      <Row style={{ flexWrap: 'wrap', marginBottom: 6 }}>
        <Pill label={typeLabel(q)} />
        {levelOf(q) ? <Pill icon={levelOf(q).icon} label={levelOf(q).label} a11yLabel={`المستوى: ${levelOf(q).label}. ${levelOf(q).hint}`} /> : null}
      </Row>
      {taskOf(q) ? <Txt size={14} weight="700" color={theme.primary} style={{ marginBottom: 8 }}>{`المطلوب: ${taskOf(q)}`}</Txt> : null}
      {canSpeak ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${qTitle(q)}. اضغط لسماع السؤال`} accessibilityHint="يقرأ السؤال بصوت عالٍ" onPress={toggleSpeak}
          style={{ marginBottom: 6, padding: 8, borderRadius: 10, backgroundColor: speaking ? `${theme.accent}55` : 'transparent', borderWidth: 1, borderColor: speaking ? theme.accent : 'transparent' }}>
          <Txt size={20} weight="700">{qTitle(q)}</Txt>
        </Pressable>
      ) : <Txt size={20} weight="700" style={{ marginBottom: 16 }}>{qTitle(q)}</Txt>}
      {canSpeak ? <Txt size={12} color={theme.sub} style={{ marginBottom: 12 }}>🔊 اضغط على السؤال لسماعه</Txt> : null}
      <Body q={q} answer={answer} onChange={onChange} eliminated={eliminated} defer={defer} revealed={revealed} />
      {hints.length ? (
        <View style={{ marginTop: 8 }}>
          {hints.slice(0, hn).map((h, i) => <Txt key={i} color={theme.primary} accessibilityLiveRegion="polite" style={{ marginBottom: 4 }}>{`💡 تلميح ${i + 1}: ${h}`}</Txt>)}
          {hn < hints.length ? <Btn title={`💡 تلميح (${hn + 1} من ${hints.length})`} kind="outline" onPress={() => setHn(hn + 1)} /> : null}
        </View>
      ) : null}
    </View>
  );
}
