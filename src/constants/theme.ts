import { Platform, StyleSheet } from 'react-native';

export const GT_THEME = {
  colors: {
    // Canvas & Layering
    bgCanvas: '#060E18',          // Deepest background
    panelBg: '#0B1B2C',           // Main container dialogs
    panelBorder: '#1A3B5C',       // Beveled panel border
    slotBg: '#071421',            // Recessed inventory slot background
    slotBorder: '#142E47',        // Subtle slot edge

    // Active Card States (No flat blinding fills)
    cardActiveBg: '#10273F',       // Rich highlighted navy
    cardActiveBorder: '#FFC83B',   // Glowing World Lock Gold border
    cardActiveCyan: '#00E5FF',     // Glowing Diamond Lock Cyan border

    // Accents & Badges
    gold: '#FFC83B',
    goldGlow: 'rgba(255, 200, 59, 0.15)',
    cyan: '#00E5FF',
    cyanGlow: 'rgba(0, 229, 255, 0.12)',
    greenSurplus: '#2ECC71',
    greenBadgeBg: '#082916',

    // Text Hierarchy
    textPrimary: '#F1F7FF',        // Crisp ice-white
    textSecondary: '#7A9EB8',      // Soft steel blue
    textGold: '#FFE072',           // Muted readable gold
    textDim: '#45657E',            // Placeholder & bracket text
  },
} as const;

export const COLORS = {
  // 1. Root & Dialog Backgrounds
  bg: GT_THEME.colors.bgCanvas,
  card: GT_THEME.colors.panelBg,
  cardInner: GT_THEME.colors.slotBg,
  surfaceElevated: '#0C2034',
  
  // 2. Borders & Bevels
  border: GT_THEME.colors.panelBorder,
  borderStrong: '#25507B',
  borderFocus: GT_THEME.colors.cyan,
  borderLight: '#235D96',
  
  // Dialog Outer Bevel
  dialogBorderTopLeft: '#265482',
  dialogBorderBottomRight: '#03080F',
  
  // Slot Inset Bevel
  slotBg: GT_THEME.colors.slotBg,
  slotBorder: GT_THEME.colors.slotBorder,
  slotBorderTopLeft: '#030910',
  slotBorderBottomRight: '#1C3E60',
  
  // 3. Typography & Accents
  text: GT_THEME.colors.textPrimary,
  textMuted: GT_THEME.colors.textSecondary,
  textDim: GT_THEME.colors.textDim,
  gold: GT_THEME.colors.gold,
  goldActive: GT_THEME.colors.gold,
  textGold: GT_THEME.colors.textGold,
  cyan: GT_THEME.colors.cyan,
  cyanGlow: GT_THEME.colors.cyan,
  blueActiveBg: GT_THEME.colors.cardActiveBg,
  danger: '#FF4B4B',
  accentGreen: GT_THEME.colors.greenSurplus,
  greenSurplus: GT_THEME.colors.greenSurplus,
  
  // 4. Inverted / Active Accent
  invertedBg: GT_THEME.colors.cardActiveBg,
  invertedText: GT_THEME.colors.textGold,
  
  // 5. Primary Badges (PROFIT OPTIMIZER, BAN-SAFE, NET RETURN)
  badgePrimaryBg: '#133B61',
  badgePrimaryBorder: '#235D96',
  badgePrimaryText: GT_THEME.colors.textPrimary,
  
  // 6. Surplus / Positive Net Badges (+282 SURPLUS, +42.3 WL)
  badgeSurplusBg: GT_THEME.colors.greenBadgeBg,
  badgeSurplusBorder: GT_THEME.colors.greenSurplus,
  badgeSurplusText: GT_THEME.colors.greenSurplus,
  
  // 7. Active Selection Pills & Buttons (Refined: No Flat Yellow Glare!)
  cardActiveBg: GT_THEME.colors.cardActiveBg,
  cardActiveBorder: GT_THEME.colors.cardActiveBorder,
  cardActiveCyan: GT_THEME.colors.cardActiveCyan,
  pillActiveBg: GT_THEME.colors.cardActiveBg,
  pillActiveBorder: GT_THEME.colors.cardActiveBorder,
  pillActiveText: GT_THEME.colors.textGold,
  pillInactiveBg: GT_THEME.colors.slotBg,
  pillInactiveBorder: GT_THEME.colors.slotBorder,
  pillInactiveText: GT_THEME.colors.textSecondary,
  
  // 8. Navigation Tab Bar
  tabBarBg: '#07121E',
  tabBarBorder: GT_THEME.colors.panelBorder,
  tabBarActive: GT_THEME.colors.gold,
  tabBarInactive: GT_THEME.colors.textDim,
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
  // Primary Badge: PROFIT OPTIMIZER, BAN-SAFE, NET RETURN
  badgeTier1: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTier1Text: {
    color: COLORS.badgePrimaryText,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  // Inset / Slot Badge
  badgeTier2: {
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
  badgeTier2Text: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  // Secondary Muted Badge
  badgeTier3: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTier3Text: {
    color: COLORS.textDim,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  // Surplus / Positive Net Badges (+282 SURPLUS, +42.3 WL)
  badgeSurplus: {
    backgroundColor: COLORS.badgeSurplusBg,
    borderWidth: 1,
    borderColor: COLORS.badgeSurplusBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSurplusText: {
    color: COLORS.badgeSurplusText,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // Main Cards & Dialog Containers (Outer Bevel: Top/Left #2a76b0, Bottom/Right #05101a)
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
    padding: 16,
    marginBottom: 12,
  },
  // Recessed Sub-Containers & Inset Cards (Slot Look)
  cardInner: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    padding: 12,
  },
  slot: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    padding: 10,
  },

  // Typography
  // Section bracket labels: [ SELECT FARMABLE CROP ], [ CALCULATED PROJECTIONS ]
  sectionLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.gold,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  monoHeading: {
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '800',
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

  // Selection Pills
  pillActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderWidth: 1.5,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillActiveText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textGold,
  },
  pillInactive: {
    backgroundColor: COLORS.slotBg,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pillInactiveText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },

  // Buttons
  primaryButton: {
    backgroundColor: COLORS.cardActiveBg,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  primaryButtonText: {
    color: COLORS.textGold,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  secondaryButton: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryButtonText: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
});
