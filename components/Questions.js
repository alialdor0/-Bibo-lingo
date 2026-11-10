import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Btn, Card, Field, Txt } from './UI';
import { PRACTICE_PASS, isComplete, qTitle, shuffledIndices, typeLabel } from '../utils/exam';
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

// بعد أن يكتب الطالب إجابته: تظهر الإجابة النموذجية ويقيّم نفسه، ويمكنه التمرن على كتابتها.
function Reveal({ model, answer, onChange, free }) {
  const { theme } = useApp();
  const a = answer || {};
  return (
    <View>
      <Card>
        <Txt weight="700" color={theme.primary} style={{ marginBottom: 4 }}>الإجابة النموذجية</Txt>
        <Txt>{model}</Txt>
      </Card>
      <Txt weight="700" style={{ marginVertical: 8 }}>قيّم إجابتك بصدق لتنتقل إلى السؤال التالي</Txt>
      <Opt label="إجابتي صحيحة" selected={a.rate === 1} onPress={() => onChange({ ...a, rate: 1 })} />
      <Opt label="إجابتي ناقصة" selected={a.rate === 0.5} onPress={() => onChange({ ...a, rate: 0.5 })} />
      <Opt label="إجابتي خاطئة" selected={a.rate === 0} onPress={() => onChange({ ...a, rate: 0 })} />
      {free ? null : (
        <View>
          <Field label="تمرّن على كتابة الإجابة النموذجية (اختياري)" value={a.copy || ''} multiline placeholder="اكتب الإجابة النموذجية هنا"
            onChangeText={(copy) => onChange({ ...a, copy })} />
          <Marks items={checkCopy(a.copy, model)} />
        </View>
      )}
    </View>
  );
}

// الأزرار قبل ظهور الإجابة النموذجية: لا تظهر إلا بعد أن يكتب الطالب إجابته.
function Gate({ need, answer, onChange }) {
  const { theme } = useApp();
  const a = answer || {};
  const ready = wordsOf(a.text).length >= need;
  return (
    <View>
      <Btn title="أظهر الإجابة النموذجية" disabled={!ready} onPress={() => onChange({ ...a, shown: true })} />
      {!ready ? <Txt size={14} color={theme.sub} style={{ marginTop: 6 }}>{`اكتب ${need} ${need > 10 ? 'كلمة' : need === 1 ? 'كلمة' : 'كلمات'} على الأقل لتظهر الإجابة النموذجية. كتبت ${wordsOf(a.text).length}.`}</Txt> : null}
    </View>
  );
}

function Self({ q, answer, onChange }) {
  const { theme } = useApp();
  const a = answer || {};
  if (a.practice) {
    const acc = copyAccuracy(a.copy, q.model);
    const pass = acc >= PRACTICE_PASS;
    return (
      <View>
        <Card>
          <Txt weight="700" color={theme.primary} style={{ marginBottom: 4 }}>الإجابة النموذجية: اكتبها في الحقل لتتمرن عليها</Txt>
          <Txt>{q.model}</Txt>
        </Card>
        <Field label="اكتب الإجابة النموذجية" value={a.copy || ''} multiline placeholder="انسخ الإجابة هنا"
          onChangeText={(copy) => onChange({ ...a, copy })} />
        <Marks items={checkCopy(a.copy, q.model)} />
        <Txt weight="700" color={pass ? theme.primary : theme.sub}>{`دقتك ${Math.round(acc * 100)}٪. ${pass ? 'أحسنت، يمكنك المتابعة، وتحسب لك نصف الدرجة في وضع التدريب.' : 'تحتاج إلى 80٪ لتنتقل إلى السؤال التالي.'}`}</Txt>
        <Opt label="أفضّل أن أجيب بنفسي" onPress={() => onChange({ text: a.text || '' })} />
      </View>
    );
  }
  return (
    <View>
      <Field label="إجابتك" value={a.text || ''} multiline placeholder="اكتب إجابتك هنا"
        onChangeText={(text) => onChange({ ...a, text })} />
      {q.free ? <Txt size={14} color={theme.sub}>{`عدد كلماتك: ${wordsOf(a.text).length}`}</Txt> : <Marks items={checkOwn(a.text, q.model)} own />}
      {a.shown ? <Reveal model={q.model} answer={a} onChange={onChange} free={q.free} /> : (
        <View>
          <Gate need={q.min || minWords(q.model)} answer={a} onChange={onChange} />
          {q.free ? null : <Opt label="أرني الإجابة لأتمرن على كتابتها" onPress={() => onChange({ ...a, practice: true })} />}
        </View>
      )}
    </View>
  );
}

function TFX({ q, answer, onChange }) {
  const a = answer || {};
  const needFix = a.v === false && !q.answer;
  return (
    <View>
      <Opt label="صح" selected={a.v === true} onPress={() => onChange({ ...a, v: true })} />
      <Opt label="خطأ" selected={a.v === false} onPress={() => onChange({ ...a, v: false })} />
      {needFix ? (
        <View>
          <Field label="اكتب الصواب" value={a.text || ''} multiline placeholder="صحّح العبارة"
            onChangeText={(text) => onChange({ ...a, text })} />
          <Marks items={checkOwn(a.text, q.fix)} own />
          {a.shown ? <Reveal model={q.fix} answer={a} onChange={onChange} /> : <Gate need={minWords(q.fix)} answer={a} onChange={onChange} />}
        </View>
      ) : null}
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

export default function Question({ q, answer, onChange }) {
  const { theme } = useApp();
  const Body = BODY[q.type];
  return (
    <View>
      <Txt size={14} color={theme.sub} style={{ marginBottom: 6 }}>{typeLabel(q)}</Txt>
      <Txt size={20} weight="700" style={{ marginBottom: 16 }}>{qTitle(q)}</Txt>
      <Body q={q} answer={answer} onChange={onChange} />
    </View>
  );
}
