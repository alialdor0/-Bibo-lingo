// دخول ناعم لمحتوى جديد (ظهور وانزلاق قصير). يتوقف إن فعّل الجهاز «تقليل الحركة» أو أوقف الطالب حركة بيبو.
import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';
import { useApp } from '../context/AppContext';

export default function FadeIn({ children, style, distance = 14 }) {
  const { settings } = useApp();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let alive = true;
    const off = settings && settings.biboMotion === 'off';
    if (off) { v.setValue(1); return undefined; }
    AccessibilityInfo.isReduceMotionEnabled().then((r) => {
      if (!alive) return;
      if (r) v.setValue(1); else Animated.timing(v, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    }).catch(() => v.setValue(1));
    return () => { alive = false; };
  }, []);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }] }, style]}>{children}</Animated.View>;
}
