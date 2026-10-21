import { Platform, StyleSheet } from 'react-native';

export const COLORS = {
  bg: '#000000',
  card: '#09090B',
  cardInner: '#121215',
  surfaceElevated: '#18181B',
  border: '#27272A',
  borderStrong: '#52525B',
  borderFocus: '#FFFFFF',
  text: '#FAFAFA',
  textMuted: '#A1A1AA',
  textDim: '#52525B',
  invertedBg: '#FFFFFF',
  invertedText: '#000000',
  borderLight: '#E4E4E7',
} as const;

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const SANS_FONT = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
});

export const SHARED_STYLES = StyleSheet.create({
  // Badges
  badgeTier1: {
    backgroundColor: COLORS.invertedBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTier1Text: {
    color: COLORS.invertedText,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  badgeTier2: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTier2Text: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  badgeTier3: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTier3Text: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // Cards & Surfaces
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  cardInner: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },

  // Typography
  sectionLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  monoHeading: {
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  monoValue: {
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  monoSmall: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    color: COLORS.textMuted,
  },

  // Buttons
  primaryButton: {
    backgroundColor: COLORS.invertedBg,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: COLORS.invertedText,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  secondaryButton: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryButtonText: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
});
