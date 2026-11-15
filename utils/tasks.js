// بطاقة «مهمتي الآن»: نشاط واحد مناسب يُحسب محلياً من سجل الطالب، دون خادم.
import { daysUntil, dueLabel } from './dates';
import { chapterProgress } from './stats';
import { openErrorIds } from './errors';
import { unseenIds } from './build';
import { qIndex } from './qindex';
import { dueCards } from './srs';

export function computeTask(gradeId, gp) {
  const homework = (gp.homework || []).filter((h) => !h.done).sort((a, b) => a.due.localeCompare(b.due));
  const urgent = homework.find((h) => daysUntil(h.due) <= 1);
  if (urgent) {
    const late = daysUntil(urgent.due) < 0;
    return { id: 'homework', icon: late ? '⏰' : '📌', title: `${urgent.kind === 'exam' ? 'استعد لاختبار' : 'أنجز واجب'} ${urgent.subject}`, body: `${urgent.title} (${dueLabel(urgent.due)})`, cta: 'افتح الواجبات', action: { type: 'homework' } };
  }
  const r = gp.rescue;
  if (r && !(r.steps || []).every(Boolean)) {
    const n = (r.steps || []).filter(Boolean).length;
    return { id: 'rescue', icon: '🛟', title: 'أكمل مسار تحسين درجتك', body: `${r.subject}: أنجزت ${n} من 3 خطوات.`, cta: 'تابع المسار', action: { type: 'rescue' } };
  }
  const open = openErrorIds(gp.errors);
  if (open.length) {
    const ids = open.sort((a, b) => (gp.errors[b].w - gp.errors[a].w) || String(gp.errors[a].last).localeCompare(String(gp.errors[b].last))).slice(0, 5);
    return { id: 'review', icon: '🔁', title: `راجع ${ids.length === 1 ? 'سؤالاً واحداً' : `${ids.length} أسئلة`} أخطأت فيها`, body: 'مراجعة قصيرة تحوّل الخطأ إلى إتقان.', cta: 'ابدأ المراجعة', action: { type: 'review', ids } };
  }
  const due = dueCards(gp.notes || []);
  if (due.length) return { id: 'cards', icon: '🃏', title: `راجع ${due.length === 1 ? 'بطاقة واحدة' : `${Math.min(due.length, 10)} بطاقات`} اليوم`, body: 'بلا كتابة: قل الجواب بصوتك ثم قارن.', cta: 'ابدأ مراجعة البطاقات', action: { type: 'cards' } };
  const noteTask = (gp.notes || []).find((n) => n.task && !n.task.done);
  if (noteTask) return { id: 'notes', icon: '📝', title: 'مهمة مراجعة من مفكرتك', body: noteTask.title, cta: 'افتح مفكرتي', action: { type: 'notes' } };
  const cont = (gp.recent || []).find((x) => !x.done);
  if (cont) return { id: 'continue', icon: '📖', title: 'تابع من حيث توقفت', body: `${cont.title}${cont.sub ? `، ${cont.sub}` : ''}`, cta: 'تابع', action: { type: 'continue', item: cont } };
  const cp = chapterProgress(gradeId, gp);
  const weak = qIndex(gradeId).chapters.filter((c) => cp[c.key].best !== null && cp[c.key].best < 60).sort((a, b) => cp[a.key].best - cp[b.key].best)[0];
  if (weak) return { id: 'chapter', icon: '🎯', title: `راجع ${weak.ch.title}`, body: `${weak.subject}: آخر نتيجة ${cp[weak.key].best} من 100.`, cta: 'افتح الملخص', action: { type: 'chapter', bookId: weak.book.id, chapterId: weak.ch.id } };
  const ids = unseenIds(gradeId, gp, 6);
  if (ids.length) return { id: 'quiz', icon: '⚡', title: 'حل مجموعة قصيرة من الأسئلة', body: `${ids.length} أسئلة جديدة لم تحلها بعد.`, cta: 'ابدأ', action: { type: 'quiz', ids } };
  return { id: 'library', icon: '📚', title: 'ابدأ من المكتبة', body: 'اختر باباً واقرأ ملخصه.', cta: 'افتح المكتبة', action: { type: 'library' } };
}
