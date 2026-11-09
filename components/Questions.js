import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Card, Field, Txt } from './UI';
import { qTitle, shuffledIndices, typeLabel } from '../utils/exam';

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

// قارن إجابتك بالإجابة النموذجية ثم قيّم نفسك بصدق.
function Reveal({ model, answer, onChange }) {
  const { theme } = useApp();
  const a = answer || {};
  if (!a.shown) {
    return <Opt label="أظهر الإجابة النموذجية" onPress={() => onChange({ ...a, shown: true })} />;
  }
  return (
    <View>
      <Card>
        <Txt weight="700" color={theme.primary} style={{ marginBottom: 4 }}>الإجابة النموذجية</Txt>
        <Txt>{model}</Txt>
      </Card>
      <Txt weight="700" style={{ marginVertical: 8 }}>قيّم إجابتك بصدق</Txt>
      <Opt label="إجابتي صحيحة" selected={a.rate === 1} onPress={() => onChange({ ...a, rate: 1 })} />
      <Opt label="إجابتي ناقصة" selected={a.rate === 0.5} onPress={() => onChange({ ...a, rate: 0.5 })} />
      <Opt label="إجابتي خاطئة" selected={a.rate === 0} onPress={() => onChange({ ...a, rate: 0 })} />
    </View>
  );
}

function Self({ q, answer, onChange }) {
  const a = answer || {};
  return (
    <View>
      <Field label="إجابتك" value={a.text || ''} multiline placeholder="اكتب إجابتك هنا"
        onChangeText={(text) => onChange({ ...a, text })} />
      <Reveal model={q.model} answer={a} onChange={onChange} />
    </View>
  );
}

function TFX({ q, answer, onChange }) {
  const a = answer || {};
  return (
    <View>
      <Opt label="صح" selected={a.v === true} onPress={() => onChange({ ...a, v: true })} />
      <Opt label="خطأ" selected={a.v === false} onPress={() => onChange({ ...a, v: false })} />
      {a.v === false ? (
        <View>
          <Field label="اكتب الصواب" value={a.text || ''} multiline placeholder="صحّح العبارة"
            onChangeText={(text) => onChange({ ...a, text })} />
          <Reveal model={q.fix} answer={a} onChange={onChange} />
        </View>
      ) : null}
    </View>
  );
}

// أجب عن (ن) فقط من عدة فقرات.
function Pick({ q, answer, onChange }) {
  const { theme } = useApp();
  const a = answer || {};
  const done = q.items.filter((it) => isAnsweredItem(a[it.id])).length;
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
const isAnsweredItem = (x) => x !== undefined && x !== null && (typeof x !== 'object' || Object.keys(x).length > 0) && x !== '';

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
