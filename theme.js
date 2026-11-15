// الألوان وأحجام الخط. لون السبورة الخضراء مع أصفر قلم الرصاص.
export const THEMES = {
  light: { bg: '#F6F7F2', card: '#FFFFFF', border: '#DCE3D7', text: '#1B2A24', sub: '#5B6B63', primary: '#1F5C4A', onPrimary: '#FFFFFF', accent: '#F2B705', danger: '#B3261E' },
  dark: { bg: '#0F1814', card: '#17231D', border: '#26362D', text: '#EEF3EE', sub: '#B4C5BB', primary: '#4FB38F', onPrimary: '#0B1410', accent: '#F2B705', danger: '#F2B8B5' },
  // تباين عالٍ: نص أسود على أبيض وحدود واضحة، وليلي بنص أبيض على أسود.
  hcLight: { bg: '#FFFFFF', card: '#FFFFFF', border: '#000000', text: '#000000', sub: '#1F1F1F', primary: '#00382B', onPrimary: '#FFFFFF', accent: '#8A5A00', danger: '#8B0000' },
  hcDark: { bg: '#000000', card: '#000000', border: '#FFFFFF', text: '#FFFFFF', sub: '#E6E6E6', primary: '#7CFFCB', onPrimary: '#000000', accent: '#FFD84D', danger: '#FF9C9C' },
};
export const pickTheme = (s) => {
  const dark = !!(s && s.darkMode); const hc = !!(s && s.highContrast);
  return hc ? (dark ? THEMES.hcDark : THEMES.hcLight) : (dark ? THEMES.dark : THEMES.light);
};
export const FONT_SCALES = { S: 0.9, M: 1, L: 1.2, XL: 1.4 };
