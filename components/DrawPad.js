// لوحة رسم بلا مكتبات: الخطوط تُحفظ كنقاط نسبية (من 0 إلى 1) وتُرسم قطعاً قصيرة، فتُعرض بأي حجم.
import React, { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';

export const MAX_SEGMENTS = 2500;

export function Strokes({ strokes, width, height, live }) {
  const segs = [];
  [...strokes, ...(live ? [live] : [])].forEach((s, si) => {
    const th = (s.w || 3) * (width / 320);
    for (let i = 1; i < s.p.length; i++) {
      const x1 = s.p[i - 1][0] * width; const y1 = s.p[i - 1][1] * height; const x2 = s.p[i][0] * width; const y2 = s.p[i][1] * height;
      const len = Math.hypot(x2 - x1, y2 - y1) + th * 0.6;
      segs.push(<View key={`${si}-${i}`} pointerEvents="none" style={{ position: 'absolute', left: (x1 + x2) / 2 - len / 2, top: (y1 + y2) / 2 - th / 2, width: len, height: th, borderRadius: th / 2, backgroundColor: s.c, transform: [{ rotate: `${Math.atan2(y2 - y1, x2 - x1)}rad` }] }} />);
    }
    if (s.p.length === 1) segs.push(<View key={`${si}-d`} pointerEvents="none" style={{ position: 'absolute', left: s.p[0][0] * width - th / 2, top: s.p[0][1] * height - th / 2, width: th, height: th, borderRadius: th / 2, backgroundColor: s.c }} />);
  });
  return <>{segs}</>;
}
export const countSegments = (strokes) => strokes.reduce((n, s) => n + Math.max(1, s.p.length - 1), 0);

export default function DrawPad({ strokes, onChange, color, thickness = 3, width, height, bg = '#FFFFFF' }) {
  const [live, setLive] = useState(null);
  const ref = useRef({}); ref.current = { strokes, onChange, color, thickness, width, height };
  const cur = useRef(null);
  const norm = (e) => { const { width: w, height: h } = ref.current; return [Math.max(0, Math.min(1, e.nativeEvent.locationX / w)), Math.max(0, Math.min(1, e.nativeEvent.locationY / h))]; };
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      if (countSegments(ref.current.strokes) >= MAX_SEGMENTS) return;
      cur.current = { c: ref.current.color, w: ref.current.thickness, p: [norm(e)] }; setLive({ ...cur.current });
    },
    onPanResponderMove: (e) => {
      const s = cur.current; if (!s) return;
      const p = norm(e); const last = s.p[s.p.length - 1]; const { width: w, height: h } = ref.current;
      if (Math.hypot((p[0] - last[0]) * w, (p[1] - last[1]) * h) < 4) return;
      s.p.push(p); setLive({ ...s, p: [...s.p] });
    },
    onPanResponderRelease: () => { const s = cur.current; cur.current = null; setLive(null); if (s) ref.current.onChange([...ref.current.strokes, s]); },
    onPanResponderTerminate: () => { cur.current = null; setLive(null); },
  })).current;
  return (
    <View {...pan.panHandlers} style={{ width, height, backgroundColor: bg, borderWidth: 1, borderColor: '#999', overflow: 'hidden' }}>
      <Strokes strokes={strokes} width={width} height={height} live={live} />
    </View>
  );
}
