// احتفال قصير: رموز تتساقط مرة واحدة. زينة فقط: مخفي عن قارئ الشاشة، ويُلغى كلياً إن طلب الجهاز «تقليل الحركة».
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Dimensions, Easing, View } from 'react-native';
import { confettiSpec } from '../utils/celebrate';

export default function Confetti({ count = 16, seed = 1 }) {
  const [still, setStill] = useState(false);
  const specs = useMemo(() => confettiSpec(count, seed), [count, seed]);
  const vals = useRef(specs.map(() => new Animated.Value(0))).current;
  const { width, height } = Dimensions.get('window');
  useEffect(() => {
    let on = true;
    try { AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (on) setStill(!!v); }).catch(() => {}); } catch (e) { /* لا شيء */ }
    return () => { on = false; };
  }, []);
  useEffect(() => {
    if (still) return undefined;
    const group = Animated.parallel(specs.map((s, i) => Animated.timing(vals[i], { toValue: 1, duration: s.duration, delay: s.delay, easing: Easing.out(Easing.quad), useNativeDriver: true })));
    group.start();
    return () => group.stop();
  }, [still]);
  if (still) return null;
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.7, overflow: 'hidden' }}>
      {specs.map((s, i) => (
        <Animated.Text key={i} style={{ position: 'absolute', left: s.x * (width - 36), top: -30, fontSize: s.size, opacity: vals[i].interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }), transform: [{ translateY: vals[i].interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.62] }) }, { translateX: vals[i].interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, s.drift, -s.drift / 2] }) }, { rotate: vals[i].interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${s.spin}deg`] }) }] }}>{s.emoji}</Animated.Text>
      ))}
    </View>
  );
}
