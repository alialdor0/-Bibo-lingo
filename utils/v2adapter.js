// يحوّل كتاباً مكتوباً بالهيكل الجديد (schema 2.0: حلقات ودروس واختبار شامل) إلى الصيغة التي يقرؤها التطبيق الآن
// (كتاب فيه أبواب وأسئلة وملخصات)، فيعمل كل ما بُني على الصيغة القديمة (التدريب والاختبارات والأخطاء) دون تغيير.
// الأبواب = الدروس. أسئلة الاختبار الشامل تُدمج مع أسئلة الدروس وتبقى معرّفاتها في book.modules[].exam.questionIds.
// دالة صرفة بلا اعتماد على React، فتُختبر مباشرة.

const pageLine = (n) => `📖 مكان الإجابة في الكتاب: صفحة ${n}.`;
const str = (x) => typeof x === 'string' && x.trim().length > 0;

export function toLegacyQuestion(q) {
  const base = { id: q.question_id, pageRef: q.book_page_ref, why: [q.explanation, pageLine(q.book_page_ref)].filter(str).join('\n') };
  const help = q.app_help || {};
  const hints = str(help.rule_hint) ? { hints: [help.rule_hint] } : {};
  const last = str(help.final_hint) ? { lastHint: help.final_hint } : {};
  const extra = { ...hints, ...last };
  switch (q.question_type) {
    case 'multiple_choice':
      return { ...base, type: 'mcq', text: q.question_text, options: [...q.options], answer: q.options.indexOf(q.correct_answer), ...extra };
    case 'true_false': {
      const truth = q.correct_answer === 'صحيحة';
      const text = q.statement || q.question_text;
      if (!truth && str(q.correct_statement)) return { ...base, type: 'tfx', text, answer: false, fix: q.correct_statement, ...extra };
      return { ...base, type: 'tf', text, answer: truth, ...extra };
    }
    case 'fill_in_blank': {
      const accepted = (q.accepted_answers || []).filter((a) => a !== q.correct_answer);
      return { ...base, type: 'fill', text: q.question_text, answer: q.correct_answer, ...(accepted.length ? { accepted } : {}), ...extra };
    }
    case 'matching':
      return { ...base, type: 'match', text: q.question_text, pairs: q.pairs.map((p) => [p.left, p.right]), ...extra };
    case 'ordering':
      return { ...base, type: 'order', text: q.question_text, items: [...q.correct_order], ...extra };
    case 'written':
      return { ...base, type: 'self', kind: q.written_kind || 'other', text: q.question_text, model: q.model_answer, points: q.points || 1, written: true };
    default:
      throw new Error(`نوع سؤال غير معروف في الهيكل الجديد: ${q.question_type}`);
  }
}

const lines = (arr, mark = '• ') => arr.filter(str).map((x) => `${mark}${x}`).join('\n');
const plainHint = (h) => String(h).replace(/^تلميح \d+:\s*/, '');

// ملخص الدرس بصيغة الأقسام (intro + sections + definitions): الترحيب، النبذة، الخطوات، الأمثلة المحلولة، ثم أمثلة التفكير الذاتي.
export function lessonSummary(lesson) {
  const lc = lesson.lesson_content;
  const sections = [
    { h: 'نبذة عن الدرس', body: [lc.overview.summary, lines(lc.overview.key_rules_bullets)].filter(str).join('\n') },
    { h: 'نصيحة المرشد', body: lc.overview.mentor_tip },
    ...lc.step_by_step_explanation.map((s) => ({ h: s.step_title, body: [s.visual_text, s.mentor_voice_text, s.alternative_simple_explanation ? `بصياغة أبسط: ${s.alternative_simple_explanation}` : ''].filter(str).join('\n\n') })),
    ...lc.examples_section.solved_examples.map((e, i) => ({ h: `مثال محلول ${i + 1} (${e.difficulty_level})`, body: [e.question_prompt, e.solution_steps.map((t, k) => `${k + 1}. ${t.text}`).join('\n'), e.mentor_comment].filter(str).join('\n\n') })),
    ...lc.examples_section.unsolved_examples.map((e, i) => ({ h: `جرّب بنفسك ${i + 1}`, body: [e.question_prompt, `تلميحات:\n${lines(e.progressive_hints.map(plainHint))}`, `الحل: ${e.hidden_answer}`, e.mentor_encouragement].filter(str).join('\n\n') })),
  ];
  return {
    intro: lesson.mentor_welcome.dialogue,
    sections,
    definitions: (lc.key_terms || []).filter((d) => str(d.term) && str(d.definition)).map((d) => ({ term: d.term, def: d.definition })),
  };
}

export function toLegacyBook(doc) {
  const subject = doc.subjects[0];
  const chapters = []; const questions = []; const summaries = {}; const modules = [];
  subject.modules.forEach((m) => {
    const chapterIds = [];
    m.lessons.forEach((l) => {
      const id = `c${l.lesson_order}`; chapterIds.push(id);
      const summary = lessonSummary(l);
      summaries[id] = summary;
      chapters.push({ id, semester: m.semester, title: l.title, pages: l.original_book_reference.page_range, module: m.module_id, summary });
      l.lesson_exercises.questions.forEach((q) => questions.push(toLegacyQuestion(q)));
    });
    const ex = m.comprehensive_three_lessons_exam;
    const examQs = ex.questions.map(toLegacyQuestion);
    questions.push(...examQs);
    modules.push({
      id: m.module_id, title: m.module_title, semester: m.semester, chapterIds,
      exam: { id: ex.exam_id, title: ex.title, passPercent: ex.passing_score_percentage, xp: ex.gamification.exam_xp_reward, badge: ex.gamification.master_badge, intro: ex.mentor_exam_intro, questionIds: examQs.map((q) => q.id) },
    });
  });
  const book = { id: subject.book_id.replace('p5-arabic', 'p5-ar'), subject: subject.subject_name, title: subject.subject_name, chapters, questions, modules };
  return { book, summaries };
}
