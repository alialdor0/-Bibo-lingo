// يسجل وقت الدراسة الفعلي (والتطبيق ظاهر على الشاشة) في سجل النشاط اليومي.
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useApp } from '../context/AppContext';

export function useStudyTimer(subject) {
  const { gradeId, logActivity } = useApp();
  useEffect(() => {
    let last = Date.now(); let active = AppState.currentState === 'active';
    const flush = () => {
      const now = Date.now();
      if (active) { const s = Math.min(90, Math.round((now - last) / 1000)); if (s > 0) logActivity(gradeId, { secs: s }, subject); }
      last = now;
    };
    const iv = setInterval(flush, 30000);
    const sub = AppState.addEventListener('change', (st) => { flush(); active = st === 'active'; });
    return () => { clearInterval(iv); flush(); sub.remove(); };
  }, [gradeId, subject]);
}
