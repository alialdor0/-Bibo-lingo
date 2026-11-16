// دخول احتفالي لطيف (تكبير وظهور تدريجي) لبطاقة إنجاز، ويتوقف إن فعّل الطالب «تقليل الحركة».
import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

export default function Celebrate({ children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((r) => {
      if (!alive) return;
      if (r) v.setValue(1); else Animated.spring(v, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
    }).catch(() => v.setValue(1));
    return () => { alive = false; };
  }, []);
  return <Animated.View style={[{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }, style]}>{children}</Animated.View>;
}
