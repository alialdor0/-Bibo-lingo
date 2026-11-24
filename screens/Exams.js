import React, { useEffect, useMemo, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { getExams } from '../data/exams';
import { chapterExam } from '../data/books';
import { isSampleContent } from '../data/books';
import { buildMinisterialExam, ministerialBooks, minutesFor } from '../data/ministerial';
import { styleOf } from '../data/subjectStyle';
import { qIndex } from '../utils/qindex';
import { chapterProgress } from '../utils/stats';
import { summarize } from '../utils/results';
import { buildChallenge } from '../utils/build';
import { openErrorIds } from '../utils/errors';
import { ActionGrid, Back, Bar, Btn, Card, Chip, Collapsible, Empty, Row, Section, Txt } from '../components/UI';
import ExamModeInfo from '../components/ExamModeInfo';
import { getPdfBooks } from '../data/pdfbooks';
import { buildHighlightExam, highlightIndex } from '../utils/highlightExam';
import { pdfWithData } from '../utils/highlightExamUI';

const subjectOf = (ex) => ex.subject || 'مواد أخرى';
const stateOf = (last) => (!last ? ['○', 'لم تحل بعد'] : last.percent >= 60 ? ['✓', 'ناجح'] : ['⚠', 'تحتاج إلى مراجعة']);

// صف اختبار ثابت التعريف خارج الشاشة، فلا يُعاد بناؤه عند كل تحديث ولا يومض.
function ExamRow({ ex, last, onPress, theme }) {
  const [mark, st] = stateOf(last);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${ex.title}، ${ex.questions.length} أسئلة، ${st}${last ? `، آخر درجة ${last.percent}` : ''}`} onPress={onPress}>
      <Card>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Txt size={17} weight="700">{ex.title}</Txt>
            <Txt size={13} color={theme.sub} style={{ marginTop: 2 }}>{`${ex.kind === 'semester' ? 'اختبار شامل للفصل' : 'اختبار صفحات'}، ${ex.questions.length} أسئلة`}</Txt>
          </View>
          <View style={{ alignItems: 'center', marginRight: 10, minWidth: 72 }}>
            <Txt size={20} color={last ? (last.percent >= 60 ? theme.primary : theme.danger) : theme.sub} style={{ textAlign: 'center' }}>{mark}</Txt>
            <Txt size={12} weight="700" color={last ? (last.percent >= 60 ? theme.primary : theme.danger) : theme.sub} style={{ textAlign: 'center' }}>{last ? `${last.percent} من 100` : st}</Txt>
          </View>
        </Row>
      </Card>
    </Pressable>
  );
}

// subject / setSubject: يرفعهما الرئيسية، فتبقى المادة المفتوحة بعد الرجوع من اختبار.
export default function Exams({ onStart, onOpenSub, subject: subjectProp, setSubject: setSubjectProp }) {
  const { theme, gradeId, progress } = useApp();
  const gp = progress[gradeId] || {};
  const results = gp.results || [];
  const mBooks = ministerialBooks(gradeId);
  const [subjectLocal, setSubjectLocal] = useState(null);
  const subject = setSubjectProp ? subjectProp : subjectLocal;
  const setSubject = setSubjectProp || setSubjectLocal;
  const [fsem, setFsem] = useState(0);        // 0 = كل الفصول
  const [fstate, setFstate] = useState('all'); // all | todo | review
  const [openMin, setOpenMin] = useState(false);
  const [openBooks, setOpenBooks] = useState({});

  const exams = useMemo(() => getExams(gradeId), [gradeId]);
  const subjects = useMemo(() => {
    const map = {};
    exams.forEach((ex) => { const k = subjectOf(ex); (map[k] = map[k] || []).push(ex); });
    return Object.keys(map).map((name) => ({ name, list: map[name] }));
  }, [exams]);

  useEffect(() => {
    if (!subject) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setSubject(null); return true; });
    return () => sub.remove();
  }, [subject]);

  const lastOf = (ex) => [...results].reverse().find((r) => r.examId === ex.id);
  const openErr = openErrorIds(gp.errors).length;
  const sum = summarize(results);
  const doneAll = exams.filter((ex) => lastOf(ex)).length;
  // كتب فيها تظليلات، لاختبار الطالب على ما ظلله.
  const hlBooks = getPdfBooks(gradeId).map((b) => ({ b, n: highlightIndex(gp, b).length })).filter((x) => x.n > 0);
  const quizHighlights = async (meta) => {
    const full = await pdfWithData(meta);
    const r = buildHighlightExam(gradeId, gp, full, { scope: 'book', spread: 1, count: 10 });
    if (!r.ok) return Alert.alert('لا يمكن بناء الاختبار', r.message);
    onStart(r.exam);
  };
  const startMinisterial = (b) => {
    const ex = buildMinisterialExam(gradeId, b);
    Alert.alert('بدء الامتحان', `مدته ${ex.minutes} دقيقة ولا يتوقف المؤقت. هل أنت مستعد؟`, [{ text: 'لاحقاً', style: 'cancel' }, { text: 'ابدأ', onPress: () => onStart(ex) }]);
  };

  // اختبار مقترح: أضعف باب أنجزته، وإلا أول باب لم تختبره.
  const suggestion = useMemo(() => {
    const idx = qIndex(gradeId); const cp = chapterProgress(gradeId, gp);
    const weak = idx.chapters.filter((c) => cp[c.key].best !== null && cp[c.key].best < 60).sort((a, b) => cp[a.key].best - cp[b.key].best)[0];
    const fresh = idx.chapters.find((c) => cp[c.key].attempts === 0 && c.book.questions.length);
    const c = weak || fresh; if (!c) return null;
    const ex = chapterExam(gradeId, c.book, c.ch);
    return ex.questions.length ? { ex, c, weak: !!weak, best: weak ? cp[c.key].best : null } : null;
  }, [gradeId, gp.results]);

  // ----- صفحة مادة -----
  if (subject) {
    const g = subjects.find((s) => s.name === subject);
    const all = g ? g.list : [];
    const pass = (ex) => {
      if (fsem && ex.semester !== fsem && ex.kind !== 'semester') return false;
      if (fsem && ex.kind === 'semester' && ex.semester !== fsem) return false;
      const last = lastOf(ex);
      if (fstate === 'todo') return !last;
      if (fstate === 'review') return !!last && last.percent < 60;
      return true;
    };
    const list = all.filter(pass);
    const semesters = list.filter((e) => e.kind === 'semester');
    const books = [...new Set(list.filter((e) => e.kind !== 'semester').map((e) => e.bookTitle || ''))];
    const done = all.filter((e) => lastOf(e)).length; const st = styleOf(subject);
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Back onPress={() => setSubject(null)} label="رجوع إلى الاختبارات" />
        <Txt size={26} weight="800" accessibilityRole="header">{`${st.icon} اختبارات ${subject}`}</Txt>
        <Card style={{ borderColor: st.color, borderWidth: 2 }}>
          <Txt weight="700">{`أنجزت ${done} من ${all.length} اختباراً`}</Txt>
          <Bar percent={all.length ? (done / all.length) * 100 : 0} label={`اختبارات ${subject}`} color={st.color} />
        </Card>
        <Section icon="🔎" title="تصفية">
          <Row style={{ flexWrap: 'wrap' }}>
            {[[0, 'كل الفصول'], [1, 'الفصل الأول'], [2, 'الفصل الثاني']].map(([k, l]) => <Chip key={k} label={l} active={fsem === k} onPress={() => setFsem(k)} />)}
          </Row>
          <Row style={{ flexWrap: 'wrap' }}>
            {[['all', 'الكل'], ['todo', 'لم أحلها'], ['review', 'تحتاج مراجعة']].map(([k, l]) => <Chip key={k} label={l} active={fstate === k} onPress={() => setFstate(k)} />)}
          </Row>
        </Section>
        {list.length === 0 ? <Empty icon="🔍" text="لا توجد اختبارات بهذه التصفية" /> : null}
        {semesters.length ? <Section icon="🏁" title="اختبارات شاملة">{semesters.map((ex) => <ExamRow key={ex.id} ex={ex} last={lastOf(ex)} theme={theme} onPress={() => onStart(ex)} />)}</Section> : null}
        {books.map((b, i) => {
          const rows = list.filter((e) => e.kind !== 'semester' && (e.bookTitle || '') === b);
          const isOpen = openBooks[b] !== undefined ? openBooks[b] : i === 0;
          return (
            <Collapsible key={b || 'x'} title={b ? `اختبارات الأبواب: ${b}` : 'اختبارات الأبواب'} sub={`${rows.filter((e) => lastOf(e)).length} من ${rows.length} أنجزتها`} open={isOpen} onToggle={() => setOpenBooks({ ...openBooks, [b]: !isOpen })}>
              {rows.map((ex) => <ExamRow key={ex.id} ex={ex} last={lastOf(ex)} theme={theme} onPress={() => onStart(ex)} />)}
            </Collapsible>
          );
        })}
      </ScrollView>
    );
  }

  // ----- الصفحة الرئيسية للاختبارات -----
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Txt size={26} weight="800" accessibilityRole="header" style={{ marginBottom: 8 }}>الاختبارات</Txt>
      <Card>
        <Txt weight="700">{`أنجزت ${doneAll} من ${exams.length} اختباراً${sum.exams ? `، المعدل ${sum.avg}` : ''}`}</Txt>
        <Bar percent={exams.length ? (doneAll / exams.length) * 100 : 0} label="إنجاز الاختبارات" />
      </Card>
      <ExamModeInfo />

      {suggestion ? (
        <Card style={{ borderColor: theme.accent, borderWidth: 2 }}>
          <Txt size={13} color={theme.sub}>مقترح لك</Txt>
          <Txt size={18} weight="800">{suggestion.ex.title}</Txt>
          <Txt color={theme.sub}>{suggestion.weak ? `نتيجتك السابقة ${suggestion.best}. فرصة جيدة لتحسينها.` : `لم تختبر هذا الباب بعد، ${suggestion.c.subject}.`}</Txt>
          <Btn title="ابدأ الاختبار" onPress={() => onStart(suggestion.ex)} />
        </Card>
      ) : null}

      <Section icon="⚡" title="اختبارات سريعة">
        <ActionGrid items={[
          { icon: '🔥', label: 'اختبار تحدي', hint: '10 أسئلة موقوتة', onPress: () => onStart(buildChallenge(gradeId, gp)) },
          { icon: '🔁', label: 'راجع أخطائي', hint: openErr ? `${openErr} تنتظر` : 'لا أخطاء مفتوحة', onPress: () => onOpenSub && onOpenSub('errors') },
          { icon: '🧩', label: 'اختبار مخصص', hint: 'تختار الوحدات والعدد', onPress: () => onOpenSub && onOpenSub('custom') },
          { icon: '📈', label: 'اختبار متكيف', hint: 'تتغير صعوبته', onPress: () => onOpenSub && onOpenSub('adaptive') },
        ]} />
      </Section>

      {hlBooks.length ? (
        <Section icon="🖍️" title="اختبار من تظليلاتي" hint="أسئلة مرتبطة بالصفحات والأسطر التي ظللتها في كتبك.">
          {hlBooks.map(({ b, n }) => (
            <Card key={b.id}>
              <Txt weight="700">{b.title}</Txt>
              <Txt size={13} color={theme.sub}>{`ظللت ${n} صفحات`}</Txt>
              <Btn title="اختبرني على تظليلاتي" onPress={() => quizHighlights(b)} />
            </Card>
          ))}
        </Section>
      ) : null}

      {mBooks.length ? (
        <Section icon="🏛️" title="الامتحان الوزاري">
          <Collapsible title="امتحانات المنهج الشامل" sub={`${mBooks.length} مواد، بمؤقت لا يتوقف`} open={openMin} onToggle={() => setOpenMin(!openMin)}>
            <Card><Txt color={theme.sub}>امتحان شامل لكل المنهج بمؤقت. لا تظهر النتيجة إلا بعد التسليم، ويُسلَّم تلقائياً عند انتهاء الوقت.</Txt></Card>
            {mBooks.map((b) => {
              const n = Math.min(b.questions.length, 30);
              return (
                <Pressable key={b.id} accessibilityRole="button" accessibilityLabel={`الامتحان الوزاري ${b.title}، ${n} سؤالاً، ${minutesFor(n)} دقيقة`} onPress={() => startMinisterial(b)}>
                  <Card><Txt size={17} weight="700">{`امتحان ${b.title} الوزاري`}</Txt><Txt size={13} color={theme.sub} style={{ marginTop: 2 }}>{`${n} سؤالاً، ${minutesFor(n)} دقيقة`}</Txt></Card>
                </Pressable>
              );
            })}
          </Collapsible>
        </Section>
      ) : null}

      <Section icon="📚" title="اختبارات المواد" hint="اختر مادة لترى اختبارات أبوابها وشاملاتها.">
        {isSampleContent(gradeId) ? <Card><Txt color={theme.sub}>الأسئلة الحالية تجريبية لعرض الشكل. نضع أسئلة كتب صفك لاحقاً.</Txt></Card> : null}
        {subjects.map((s) => {
          const done = s.list.filter((ex) => lastOf(ex)).length; const st = styleOf(s.name);
          return (
            <Pressable key={s.name} accessibilityRole="button" accessibilityLabel={`${s.name}، ${s.list.length} اختباراً، أنجزت ${done}`} onPress={() => { setFsem(0); setFstate('all'); setSubject(s.name); }}>
              <Card style={{ borderColor: st.color, borderWidth: 2 }}>
                <Txt size={19} weight="800">{`${st.icon} ${s.name}`}</Txt>
                <Txt size={13} color={theme.sub}>{`${s.list.length} اختباراً، أنجزت منها ${done}`}</Txt>
                <Bar percent={s.list.length ? (done / s.list.length) * 100 : 0} label={`اختبارات ${s.name}`} height={6} color={st.color} />
              </Card>
            </Pressable>
          );
        })}
      </Section>
    </ScrollView>
  );
}
