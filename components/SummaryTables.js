// جداول المراجعة والقوانين في ملخص الباب: تعرض summary.tables و summary.formulas إن وُجدت (تُستعمل من SummaryView).
// شكل البيانات:
//   formulas: [{ name, formula }]
//   tables:   [{ title, headers: [..], rows: [[..], ..] }]
import React from 'react';
import { ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Card, Txt } from './UI';

// بطاقة القوانين المختصرة: اسم القانون ثم صيغته في صندوق واضح.
export function FormulasCard({ formulas }) {
  const { theme } = useApp();
  if (!formulas || !formulas.length) return null;
  return (
    <Card>
      <Txt weight="800" size={18} color={theme.primary} accessibilityRole="header" style={{ marginBottom: 8 }}>قوانين مهمة</Txt>
      {formulas.map((f, i) => (
        <View key={`${f.name}:${i}`} accessible accessibilityLabel={`${f.name}: ${f.formula}`}
          style={{ marginBottom: i === formulas.length - 1 ? 0 : 10 }}>
          <Txt size={14} color={theme.sub} style={{ marginBottom: 4 }}>{f.name}</Txt>
          <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, backgroundColor: theme.bg, paddingVertical: 10, paddingHorizontal: 12 }}>
            <Txt weight="700" size={17} style={{ textAlign: 'center' }}>{f.formula}</Txt>
          </View>
        </View>
      ))}
    </Card>
  );
}

// جدول واحد: صف العناوين بلون التطبيق، وصفوف متناوبة الخلفية، والعمود الأول بخط ثقيل.
function OneTable({ table }) {
  const { theme } = useApp();
  const headers = table.headers || [];
  const rows = table.rows || [];
  const cols = Math.max(headers.length, ...rows.map((r) => r.length), 1);
  // الجداول الواسعة (أكثر من 4 أعمدة) تتحرك أفقياً بعرض ثابت للخلية بدل أن تُضغط الأعمدة.
  const wide = cols > 4;
  const cell = (text, key, style, tx) => (
    <View key={key} style={[wide ? { width: 96 } : { flex: 1 }, { paddingVertical: 8, paddingHorizontal: 6, justifyContent: 'center' }, style]}>
      <Txt size={14} {...tx} style={{ textAlign: 'center' }}>{text === undefined || text === null ? '' : String(text)}</Txt>
    </View>
  );
  const body = (
    <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, overflow: 'hidden' }}>
      {headers.length ? (
        <View accessibilityRole="header" style={{ flexDirection: 'row-reverse', backgroundColor: theme.primary }}>
          {Array.from({ length: cols }, (_, c) => cell(headers[c], `h${c}`, null, { weight: '800', color: theme.onPrimary }))}
        </View>
      ) : null}
      {rows.map((r, ri) => (
        <View key={ri} accessible accessibilityLabel={r.map((v, c) => (headers[c] ? `${headers[c]}: ${v}` : `${v}`)).join('، ')}
          style={{ flexDirection: 'row-reverse', backgroundColor: ri % 2 ? theme.bg : theme.card, borderTopWidth: 1, borderTopColor: theme.border }}>
          {Array.from({ length: cols }, (_, c) => cell(r[c], `c${ri}-${c}`, null, { weight: c === 0 ? '700' : '400' }))}
        </View>
      ))}
    </View>
  );
  return (
    <Card>
      {table.title ? <Txt weight="800" size={17} color={theme.primary} accessibilityRole="header" style={{ marginBottom: 8 }}>{table.title}</Txt> : null}
      {wide ? <ScrollView horizontal showsHorizontalScrollIndicator>{body}</ScrollView> : body}
    </Card>
  );
}

// كل جداول الباب بالترتيب.
export function TablesCards({ tables }) {
  if (!tables || !tables.length) return null;
  return <>{tables.map((t, i) => <OneTable key={`${t.title || 't'}:${i}`} table={t} />)}</>;
}
