import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Btn, Card, Field, Txt } from './UI';
import { PRACTICE_PASS, isComplete, qTitle, shuffledIndices, typeLabel } from '../utils/exam';
import { lookupQ } from '../utils/qindex';
import { mergeNotes } from '../utils/notes';
import { DEFAULT_RATE, speakOnce, stopSpeaking, ttsAvailable } from '../utils/tts';
import { checkCopy, checkOwn, copyAccuracy, minWords, wordsOf } from '../utils/arabic';

function Opt({ label, selected, onPress, disabled }) {
  const { theme } = useApp();
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled} onPress={onPress}
      style={{ borderWidth: 1.5, borderColor: selected ? theme.primary : theme.border, backgroundColor: selected ? theme.primary : theme.card, borderRadius: 12, padding: 14, marginBottom: 10, opacity: disabled ? 0.45 : 1 }}>
      <Txt color={selected ? theme.onPrimary : theme.text} weight={selected ? '700' : '400'}>{label}</Txt>
    </Pressable>
  );
}

const Fill = ({ answer, onChange }) => <Field label="إجابتك" value={answer || ''} onChangeText={onChange} placeholder="اكتب الإجابة" />;

const TF = ({ answer, onChange }) => (
  <View>
    <Opt label="صح" selected={answer === true} onPress={() => onChange(true)} />
    <Opt label="خطأ" selected={answer === false} onPress={() => onChange(false)} />
  </View>
);

function Choice({ q, answer, onChange }) {
  const order = useMemo(() => shuffledIndices(q.options.length, q.id), [q.id]);
  return <View>{order.map((i) => <Opt key={i} label={q.options[i]} selected={answer === i} onPress={() => onChange(i)} />)}</View>;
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
        : chosen.map((i, n) => <Opt key={i} selected label={`${n + 1}. ${q.items[i]}`} onPress={() => onChange(chosen.filter((x) => x !== i))} />)}
      <Txt weight="700" style={{ marginTop: 10, marginBottom: 8 }}>العناصر</Txt>
      {shown.filter((i) => !chosen.includes(i)).map((i) => <Opt key={i} label={q.items[i]} onPress={() => onChange([...chosen, i])} />)}
    </View>
  );
}

function Match({ q, answer, onChange }) {
  const { theme } = useApp();
  const [sel, setSel] = useState(null);
  const rights = useMemo(() => shuffledIndices(q.pairs.length, q.id), [q.id]);
  const a = answer || {};
  const assign = (r) => {
    if (sel === null) return;
    const next = {};
    Object.keys(a).forEach((k) => { if (a[k] !== r) next[k] = a[k]; });
    next[sel] = r;
    onChange(next);
    setSel(null);
  };
  return (
    <View>
      <Txt weight="700" style={{ marginBottom: 8 }}>اختر عنصراً ثم اختر ما يناسبه</Txt>
      {q.pairs.map((p, i) => (
        <Opt key={i} selected={sel === i} label={a[i] !== undefined ? `${p[0]} ← ${q.pairs[a[i]][1]}` : p[0]} onPress={() => setSel(sel === i ? null : i)} />
      ))}
      <Txt weight="700" color={theme.text} style={{ marginTop: 10, marginBottom: 8 }}>الخيارات</Txt>
      {rights.map((r) => <Opt key={r} label={q.pairs[r][1]} disabled={sel === null} onPress={() => assign(r)} />)}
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
function Writing({ q, model, answer, onChange, free, label, need }) {
  const { theme } = useApp();
  const a = answer || {};
  const shown = !!a.shown;
  const typedWords = wordsOf(shown ? a.orig : a.text).length;
  const ready = typedWords >= need;
  const acc = copyAccuracy(a.text, model);
  const passed = shown && (free || acc >= PRACTICE_PASS);
  const reveal = () => onChange({ ...a, shown: true, orig: a.text || '', text: free ? a.text : '' });
  return (
    <View>
      {shown ? (
        <Card>
          <Txt weight="700" color={theme.primary} style={{ marginBottom: 4 }}>{free ? 'الإجابة النموذجية' : 'الإجابة النموذجية: انقلها إلى الحقل أدناه'}</Txt>
          <Txt>{model}</Txt>
        </Card>
      ) : null}
      <Field label={shown && !free ? 'انقل الإجابة النموذجية إلى هنا' : label} value={a.text || ''} multiline
        placeholder={shown && !free ? 'اكتب الإجابة النموذجية هنا' : 'اكتب إجابتك هنا'} onChangeText={(text) => onChange({ ...a, text })} />
      {!shown ? (
        <View>
          {free ? <Txt size={14} color={theme.sub}>{`عدد كلماتك: ${wordsOf(a.text).length}`}</Txt> : <Marks items={checkOwn(a.text, model)} own />}
          <Btn title="أظهر الإجابة النموذجية" disabled={!ready} onPress={reveal} />
          {!ready ? <Txt size={14} color={theme.sub} style={{ marginTop: 6 }}>{`اكتب ${need} ${need > 2 && need <= 10 ? 'كلمات' : 'كلمة'} على الأقل لتظهر الإجابة النموذجية. كتبت ${typedWords}.`}</Txt> : null}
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
          <Txt weight="700" style={{ marginVertical: 8 }}>قيّم إجابتك الأولى بصدق لتنتقل إلى السؤال التالي</Txt>
          <Opt label="إجابتي صحيحة" selected={a.rate === 1} onPress={() => onChange({ ...a, rate: 1 })} />
          <Opt label="إجابتي ناقصة" selected={a.rate === 0.5} onPress={() => onChange({ ...a, rate: 0.5 })} />
          <Opt label="إجابتي خاطئة" selected={a.rate === 0} onPress={() => onChange({ ...a, rate: 0 })} />
          <SaveCard q={q} model={model} />
        </View>
      ) : null}
    </View>
  );
}

function Self({ q, answer, onChange }) {
  return <Writing q={q} model={q.model} answer={answer} onChange={onChange} free={q.free} label="إجابتك" need={q.min || minWords(q.model)} />;
}

function TFX({ q, answer, onChange }) {
  const a = answer || {};
  const needFix = a.v === false && !q.answer;
  return (
    <View>
      <Opt label="صح" selected={a.v === true} onPress={() => onChange({ ...a, v: true })} />
      <Opt label="خطأ" selected={a.v === false} onPress={() => onChange({ ...a, v: false })} />
      {needFix ? <Writing q={q} model={q.fix} answer={a} onChange={onChange} free={false} label="اكتب الصواب" need={minWords(q.fix)} /> : null}
    </View>
  );
}

// أجب عن (ن) فقط من عدة فقرات.
function Pick({ q, answer, onChange }) {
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
            <Body q={it} answer={a[it.id]} onChange={(v) => onChange({ ...a, [it.id]: v })} />
          </View>
        );
      })}
    </View>
  );
}

const BODY = { fill: Fill, tf: TF, def: Choice, mcq: Choice, order: Order, match: Match, self: Self, tfx: TFX, pick: Pick };

const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
// نص السؤال للقراءة: العنوان ثم الخيارات إن وُجدت (دون الإجابة).
const spokenText = (q) => {
  let s = qTitle(q);
  if ((q.type === 'mcq' || q.type === 'def') && Array.isArray(q.options)) s += `. ${q.options.map((o, i) => `${LETTERS[i]}: ${o}`).join('. ')}`;
  return s;
};

export default function Question({ q, answer, onChange }) {
  const { theme, settings } = useApp();
  const Body = BODY[q.type];
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = ttsAvailable();
  useEffect(() => () => stopSpeaking(), [q.id]);
  const toggleSpeak = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    if (speakOnce(spokenText(q), settings.voiceRate || DEFAULT_RATE, () => setSpeaking(false))) setSpeaking(true);
  };
  return (
    <View>
      <Txt size={14} color={theme.sub} style={{ marginBottom: 6 }}>{typeLabel(q)}</Txt>
      {canSpeak ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${qTitle(q)}. اضغط لسماع السؤال`} accessibilityHint="يقرأ السؤال بصوت عالٍ" onPress={toggleSpeak}
          style={{ marginBottom: 6, padding: 8, borderRadius: 10, backgroundColor: speaking ? `${theme.accent}55` : 'transparent', borderWidth: 1, borderColor: speaking ? theme.accent : 'transparent' }}>
          <Txt size={20} weight="700">{qTitle(q)}</Txt>
        </Pressable>
      ) : <Txt size={20} weight="700" style={{ marginBottom: 16 }}>{qTitle(q)}</Txt>}
      {canSpeak ? <Txt size={12} color={theme.sub} style={{ marginBottom: 12 }}>🔊 اضغط على السؤال لسماعه</Txt> : null}
      <Body q={q} answer={answer} onChange={onChange} />
    </View>
  );
}
