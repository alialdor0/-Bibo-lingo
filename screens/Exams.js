import React, { useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { getExams } from '../data/exams';
import { isSampleContent } from '../data/books';
import { buildMinisterialExam, ministerialBooks, minutesFor } from '../data/ministerial';
import { Card, Txt } from '../components/UI';
import { buildChallenge } from '../utils/build';
import { openErrorIds } from '../utils/errors';

const subjectOf = (ex) => ex.subject || 'مواد أخرى';

export default function Exams({ onStart, onOpenSub }) {
  const { theme, gradeId, progress } = useApp();
  const results = (progress[gradeId] && progress[gradeId].results) || [];
  const mBooks = ministerialBooks(gradeId);
  const [subject, setSubject] = useState(null);

  const exams = useMemo(() => getExams(gradeId), [gradeId]);
  const subjects = useMemo(() => {
    const map = {};
    exams.forEach((ex) => { const k = subjectOf(ex); (map[k] = map[k] || []).push(ex); });
    return Object.keys(map).map((name) => ({ name, list: map[name] }));
  }, [exams]);

  // زر الرجوع في الهاتف يعود من قائمة المادة إلى قائمة المواد.
  useEffect(() => {
    if (!subject) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setSubject(null); return true; });
    return () => sub.remove();
  }, [subject]);

  const gp = progress[gradeId] || {};
  const openErr = openErrorIds(gp.errors).length;
  const lastOf = (ex) => [...results].reverse().find((r) => r.examId === ex.id);
  const startMinisterial = (b) => {
    const ex = buildMinisterialExam(gradeId, b);
    Alert.alert('بدء الامتحان', `مدته ${ex.minutes} دقيقة ولا يتوقف المؤقت. هل أنت مستعد؟`, [{ text: 'لاحقاً', style: 'cancel' }, { text: 'ابدأ', onPress: () => onStart(ex) }]);
  };

  const ExamCard = ({ ex }) => {
    const last = lastOf(ex);
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`${ex.title}، ${ex.questions.length} أسئلة`} onPress={() => onStart(ex)}>
        <Card>
          <Txt size={18} weight="700">{ex.title}</Txt>
          <Txt color={theme.sub} style={{ marginTop: 4 }}>{`${ex.kind === 'semester' ? 'اختبار شامل للفصل' : 'اختبار صفحات'}${ex.bookTitle ? `، ${ex.bookTitle}` : ''}، ${ex.questions.length} أسئلة`}</Txt>
          {last ? <Txt color={theme.primary} weight="700" style={{ marginTop: 6 }}>{`آخر درجة: ${last.percent} من 100`}</Txt> : null}
        </Card>
      </Pressable>
    );
  };

  // قائمة اختبارات مادة واحدة: الشاملة أولاً، ثم اختبارات الأبواب مرتبة بحسب الكتاب.
  if (subject) {
    const g = subjects.find((s) => s.name === subject);
    const list = g ? g.list : [];
    const semesters = list.filter((e) => e.kind === 'semester');
    const books = [...new Set(list.filter((e) => e.kind !== 'semester').map((e) => e.bookTitle || ''))];
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="رجوع إلى قائمة المواد" onPress={() => setSubject(null)}>
          <Txt color={theme.primary} weight="700" style={{ marginBottom: 8 }}>رجوع إلى كل المواد</Txt>
        </Pressable>
        <Txt size={26} weight="800" style={{ marginBottom: 12 }}>{`اختبارات ${subject}`}</Txt>
        {semesters.length ? <Txt size={20} weight="800" style={{ marginBottom: 8 }}>اختبارات شاملة</Txt> : null}
        {semesters.map((ex) => <ExamCard key={ex.id} ex={ex} />)}
        {books.map((b) => (
          <View key={b}>
            <Txt size={20} weight="800" style={{ marginVertical: 8 }}>{b ? `اختبارات الأبواب: ${b}` : 'اختبارات الأبواب'}</Txt>
            {list.filter((e) => e.kind !== 'semester' && (e.bookTitle || '') === b).map((ex) => <ExamCard key={ex.id} ex={ex} />)}
          </View>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Txt size={26} weight="800" accessibilityRole="header" style={{ marginBottom: 12 }}>الاختبارات</Txt>
      <Txt size={20} weight="800" style={{ marginBottom: 8 }}>اختبارات سريعة</Txt>
      {[
        ['🔥', 'اختبار تحدي', '10 أسئلة موقوتة من أخطائك وأسئلة أصعب من مواد متنوعة', () => onStart(buildChallenge(gradeId, gp))],
        ['🔁', 'راجع أخطائي', openErr ? `${openErr} أسئلة تنتظر المراجعة` : 'لا أخطاء مفتوحة الآن', () => onOpenSub && onOpenSub('errors')],
        ['🧩', 'اختبار مخصص', 'اختر المادة والوحدات والعدد والصعوبة', () => onOpenSub && onOpenSub('custom')],
        ['📈', 'الاختبار المتكيف', 'تتغير صعوبته بحسب أدائك', () => onOpenSub && onOpenSub('adaptive')],
      ].map(([icon, title, sub, fn]) => (
        <Pressable key={title} accessibilityRole="button" accessibilityLabel={`${title}. ${sub}`} onPress={fn}>
          <Card><Txt size={18} weight="700">{`${icon} ${title}`}</Txt><Txt color={theme.sub} style={{ marginTop: 4 }}>{sub}</Txt></Card>
        </Pressable>
      ))}
      {mBooks.length ? (
        <View>
          <Txt size={20} weight="800" style={{ marginBottom: 8 }}>الامتحان الوزاري</Txt>
          <Card><Txt color={theme.sub}>امتحان شامل لكل المنهج بمؤقت. لا تظهر النتيجة إلا بعد التسليم، ويُسلَّم تلقائياً عند انتهاء الوقت.</Txt></Card>
          {mBooks.map((b) => {
            const n = Math.min(b.questions.length, 30);
            return (
              <Pressable key={b.id} accessibilityRole="button" accessibilityLabel={`الامتحان الوزاري ${b.title}، ${n} سؤالاً، ${minutesFor(n)} دقيقة`} onPress={() => startMinisterial(b)}>
                <Card><Txt size={18} weight="700">{`امتحان ${b.title} الوزاري`}</Txt><Txt color={theme.sub} style={{ marginTop: 4 }}>{`${n} سؤالاً، ${minutesFor(n)} دقيقة`}</Txt></Card>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <Txt size={20} weight="800" style={{ marginVertical: 8 }}>اختبارات التدريب بحسب المادة</Txt>
      {isSampleContent(gradeId) ? <Card><Txt color={theme.sub}>الأسئلة الحالية تجريبية لعرض الشكل. نضع أسئلة كتب صفك لاحقاً.</Txt></Card> : null}
      {subjects.map((s) => {
        const done = s.list.filter((ex) => lastOf(ex)).length;
        return (
          <Pressable key={s.name} accessibilityRole="button" accessibilityLabel={`${s.name}، ${s.list.length} اختباراً، أنجزت ${done}`} onPress={() => setSubject(s.name)}>
            <Card>
              <Txt size={20} weight="800">{s.name}</Txt>
              <Txt color={theme.sub} style={{ marginTop: 4 }}>{`${s.list.length} اختباراً، أنجزت منها ${done}`}</Txt>
            </Card>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
