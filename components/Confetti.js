// احتفال قصير بقصاصات تتساقط لمرة واحدة عند نتيجة ممتازة. زخرفي فقط، ويتوقف مع «تقليل الحركة» أو إيقاف حركة بيبو.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Dimensions, View } from 'react-native';
import { useApp } from '../context/AppContext';

const PIECES = ['🎉', '⭐', '✨', '🎊', '💫'];
const COUNT = 16;

export default function Confetti({ run }) {
  const { settings } = useApp();
  const { width, height } = Dimensions.get('window');
  const [on, setOn] = useState(false);
  const vals = useRef(Array.from({ length: COUNT }, () => new Animated.Value(0))).current;
  const spec = useMemo(() => Array.from({ length: COUNT }, (_, i) => ({ x: ((i * 53) % 100) / 100, delay: (i % 8) * 160, size: 18 + ((i * 7) % 14), ch: PIECES[i % PIECES.length], spin: i % 2 ? 1 : -1 })), []);
  useEffect(() => {
    if (!run) return undefined;
    let alive = true;
    const off = settings && settings.biboMotion === 'off';
    if (off) return undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((r) => {
      if (!alive || r) return;
      setOn(true);
      Animated.parallel(vals.map((v, i) => Animated.timing(v, { toValue: 1, duration: 2200 + (i % 5) * 200, delay: spec[i].delay, useNativeDriver: true }))).start(() => { if (alive) setOn(false); });
    }).catch(() => {});
    return () => { alive = false; };
  }, [run]);
  if (!on) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' }}>
      {spec.map((p, i) => (
        <Animated.Text key={i} style={{ position: 'absolute', left: p.x * (width - 30), fontSize: p.size, opacity: vals[i].interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
          transform: [{ translateY: vals[i].interpolate({ inputRange: [0, 1], outputRange: [-40, height * 0.9] }) }, { rotate: vals[i].interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin * 360}deg`] }) }] }}>{p.ch}</Animated.Text>
      ))}
    </View>
  );
}
