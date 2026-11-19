// مصفوفة جاهزية: صف لكل باب بنص كامل (لا اللون وحده) وشريط للدرجة.
import React from 'react';
import { Pressable, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { Bar, Card, Txt } from './UI';

export function chapterSentence(c) {
  const p = c.parts; const bits = [];
  bits.push(p.reading ? 'قرأت الملخص' : 'لم تقرأ الملخص');
  bits.push(p.exam !== null ? `أفضل اختبار ${p.exam}` : 'لم تختبر الباب');
  if (p.errors) bits.push(`${p.errors.open} أخطاء مفتوحة من ${p.errors.total}`);
  bits.push(p.days === null ? 'لم تراجعه بعد' : p.days === 0 ? 'راجعته اليوم' : `آخر مراجعة منذ ${p.days} أيام`);
  return bits.join('، ');
}

export default function ReadinessMatrix({ chapters, onPress }) {
  const { theme } = useApp();
  return (
    <View>
      {chapters.map((c) => {
        const label = `${c.title}. ${c.level}، ${c.score} من 100. ${chapterSentence(c)}`;
        const body = (
          <Card>
            <Txt weight="700" size={16}>{c.title}</Txt>
            <Txt size={13} color={theme.sub}>{`${c.level} • ${c.score} من 100`}</Txt>
            <Bar percent={c.score} label={c.title} height={8} color={c.score >= 60 ? theme.primary : theme.accent} />
            <Txt size={13} color={theme.sub}>{chapterSentence(c)}</Txt>
          </Card>
        );
        return onPress
          ? <Pressable key={c.key} accessibilityRole="button" accessibilityLabel={label} accessibilityHint="يفتح ملخص الباب" onPress={() => onPress(c)}>{body}</Pressable>
          : <View key={c.key} accessible accessibilityLabel={label}>{body}</View>;
      })}
    </View>
  );
}
