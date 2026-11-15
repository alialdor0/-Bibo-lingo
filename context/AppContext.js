import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';
import { pickTheme, FONT_SCALES } from '../theme';
import { setFeedbackSettings } from '../utils/feedback';
import { addSnapshot, backupDue } from '../utils/backup';
import { DEFAULT_SETTINGS, blankProfile, deleteState, hydrate, importState, loginState, logoutState, mapActive } from '../utils/profiles';
import { addTo, todayKey } from '../utils/activity';
import { STORE_ITEMS } from '../data/store';

const KEY = 'school:state:v2';
const OLD_KEY = 'school:state:v1';
const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [state, setState] = useState({ activeId: null, profiles: {}, settings: DEFAULT_SETTINGS });
  const [hydrated, setHydrated] = useState(false);
  const live = useRef(state); live.current = state;

  useEffect(() => {
    (async () => {
      const v2 = await loadJSON(KEY, null);
      const v1 = v2 ? null : await loadJSON(OLD_KEY, null);
      setState(hydrate(v2, v1));
      setHydrated(true);
    })();
  }, []);
  useEffect(() => { if (hydrated) saveJSON(KEY, state); }, [state, hydrated]);
  useEffect(() => { setFeedbackSettings(state.settings); }, [state.settings]);

  // نسخة احتياطية محلية تلقائية (اختيارية): مرة كل يوم تقريباً عند فتح التطبيق.
  const autoDone = useRef(false);
  useEffect(() => {
    if (!hydrated || autoDone.current) return;
    const s = state; const p = s.profiles[s.activeId];
    if (!p || !p.user || !s.settings.autoBackup || !backupDue(s.settings.lastBackup)) return;
    autoDone.current = true;
    addSnapshot(p, true).then(() => setState((x) => ({ ...x, settings: { ...x.settings, lastBackup: new Date().toISOString() } }))).catch(() => {});
  }, [hydrated, state.activeId]);

  const act = useCallback((fn) => setState((s) => mapActive(s, fn)), []);
  const login = useCallback((user) => setState((s) => loginState(s, user)), []);
  const logout = useCallback(() => setState(logoutState), []);
  const deleteStudent = useCallback((id) => setState((s) => deleteState(s, id)), []);
  const importStudent = useCallback((profile) => setState((s) => importState(s, profile)), []);
  const updateUser = useCallback((user) => act((p) => ({ ...p, user })), [act]);
  const setGrade = useCallback((gradeId) => act((p) => ({ ...p, gradeId })), [act]);
  const addGems = useCallback((n) => act((p) => ({ ...p, gems: (p.gems || 0) + n })), [act]);
  const updateProgress = useCallback((gradeId, patch) => act((p) => ({ ...p, progress: { ...p.progress, [gradeId]: { ...(p.progress[gradeId] || {}), ...patch } } })), [act]);
  // تحديث تدريجي آمن: fn(تقدم الصف) يرجع تعديلات، والمفتاح الخاص $gems يضيف جواهر في الخطوة نفسها.
  const patchGrade = useCallback((gradeId, fn) => act((p) => {
    const cur = p.progress[gradeId] || {}; const out = fn(cur) || {};
    const { $gems, ...patch } = out;
    return { ...p, gems: (p.gems || 0) + ($gems || 0), progress: { ...p.progress, [gradeId]: { ...cur, ...patch } } };
  }), [act]);
  // يسجل نشاطاً في يوم اليوم (وقت، صفحات، أسئلة...) وينسب الوقت إلى مادة إن وُجدت.
  const logActivity = useCallback((gradeId, patch, subject) => patchGrade(gradeId, (gp) => {
    const out = { activity: addTo(gp.activity, todayKey(), patch) };
    if (subject && patch.secs) out.subjTime = { ...(gp.subjTime || {}), [subject]: ((gp.subjTime || {})[subject] || 0) + patch.secs };
    return out;
  }), [patchGrade]);
  // منح شارات جديدة مرة واحدة، مع جواهر المكافأة والعناصر المرتبطة بالشارة.
  const grantBadges = useCallback((gradeId, list) => act((p) => {
    const gp = p.progress[gradeId] || {}; const have = gp.badges || {};
    const fresh = list.filter((b) => !have[b.id]);
    if (!fresh.length) return p;
    const now = new Date().toISOString(); const badges = { ...have };
    let gems = p.gems || 0; const owned = [...p.inv.owned]; const log = [...(p.inv.log || [])];
    fresh.forEach((b) => {
      badges[b.id] = now; gems += b.reward || 0;
      STORE_ITEMS.filter((it) => it.requires && it.requires.badge === b.id && !owned.includes(it.id)).forEach((it) => { owned.push(it.id); log.push({ id: it.id, at: now, how: 'badge' }); });
    });
    return { ...p, gems, inv: { ...p.inv, owned, log }, progress: { ...p.progress, [gradeId]: { ...gp, badges } } };
  }), [act]);
  const buy = useCallback((item) => act((p) => ((p.gems || 0) < item.price || p.inv.owned.includes(item.id) ? p
    : { ...p, gems: p.gems - item.price, inv: { ...p.inv, owned: [...p.inv.owned, item.id], log: [...(p.inv.log || []), { id: item.id, at: new Date().toISOString(), how: 'buy' }] } })), [act]);
  const claim = useCallback((item) => act((p) => (p.inv.owned.includes(item.id) ? p
    : { ...p, inv: { ...p.inv, owned: [...p.inv.owned, item.id], log: [...(p.inv.log || []), { id: item.id, at: new Date().toISOString(), how: 'badge' }] } })), [act]);
  const equip = useCallback((cat, id) => act((p) => ({ ...p, inv: { ...p.inv, equipped: { ...p.inv.equipped, [cat]: id } } })), [act]);
  const updateSettings = useCallback((patch) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })), []);
  const exportStudent = useCallback(() => { const s = live.current; return s.profiles[s.activeId] || null; }, []);

  const value = useMemo(() => {
    const p = state.profiles[state.activeId] || blankProfile();
    const k = FONT_SCALES[state.settings.fontSize] || 1;
    const students = Object.keys(state.profiles).filter((id) => state.profiles[id].user).map((id) => ({ id, user: state.profiles[id].user, gradeId: state.profiles[id].gradeId }));
    return {
      hydrated, activeId: state.activeId, user: state.profiles[state.activeId] ? p.user : null, gradeId: p.gradeId, gems: p.gems, inv: p.inv, progress: p.progress,
      settings: state.settings, students,
      login, logout, deleteStudent, importStudent, updateUser, setGrade, addGems, updateProgress, patchGrade, logActivity, grantBadges, buy, claim, equip, updateSettings, exportStudent,
      theme: pickTheme(state.settings),
      scale: (n) => Math.round(n * k),
    };
  }, [state, hydrated, login, logout, deleteStudent, importStudent, updateUser, setGrade, addGems, updateProgress, patchGrade, logActivity, grantBadges, buy, claim, equip, updateSettings, exportStudent]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
