// بطاقة «مهمتي الآن»: المهمة الرئيسية من المدرب (utils/coach.js).
import { coachPlan } from './coach';

export const computeTask = (gradeId, gp, now) => coachPlan(gradeId, gp, now).primary;
