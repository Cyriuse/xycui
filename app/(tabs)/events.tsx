import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
} from 'react-native';
import {
  CalendarDays,
  Sparkles,
  Award,
  Terminal,
} from 'lucide-react-native';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../../src/constants/theme';
import { GT_MONTH_EVENTS } from '../../src/constants/gtData';
import { getDaysUntil28th, getCurrentRoleDay } from '../../src/utils/calculations';

export default function EventsScreen() {
  const [selectedTier, setSelectedTier] = useState<string>('ALL');
  const [selectedPlaystyle, setSelectedPlaystyle] = useState<string>('ALL');

  // Days until Night of the Comet (28th of the month)
  const daysUntilComet = useMemo(() => getDaysUntil28th(), []);
  // Today's active Role Day in 6-day cycle
  const currentRole = useMemo(() => getCurrentRoleDay(), []);

  // Filtered 12-Month Events
  const filteredEvents = useMemo(() => {
    return GT_MONTH_EVENTS.filter((ev) => {
      const matchTier = selectedTier === 'ALL' || ev.tier === selectedTier;
      const matchPlaystyle =
        selectedPlaystyle === 'ALL' ||
        ev.playstyle === selectedPlaystyle ||
        (selectedPlaystyle === 'NO_CAPITAL' && ev.playstyle === 'NO_CAPITAL') ||
        (selectedPlaystyle === 'MULTI_FARM' && ev.playstyle === 'MULTI_FARM') ||
        (selectedPlaystyle === 'INVESTOR' && ev.playstyle === 'INVESTOR');
      return matchTier && matchPlaystyle;
    });
  }, [selectedTier, selectedPlaystyle]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* FIXED CYCLE TERMINAL STATUS BANNER */}
      <View style={styles.terminalBanner}>
        <View style={styles.terminalHeaderRow}>
          <View style={styles.terminalTag}>
            <Terminal size={13} color={COLORS.badgePrimaryText} />
            <Text style={styles.terminalTagText}>CYCLE_MONITOR // TERMINAL</Text>
          </View>
          <Text style={styles.terminalLiveText}>LIVE TICK</Text>
        </View>

        {/* Comet & Role Day Side-by-Side */}
        <View style={styles.cycleGrid}>
          {/* Night of the Comet (28th) */}
          <View style={styles.cycleCard}>
            <View style={styles.cycleCardHeader}>
              <Sparkles size={14} color={COLORS.goldActive} />
              <Text style={styles.cycleCardLabel}>NIGHT OF THE COMET</Text>
            </View>
            <Text style={styles.cycleMainMono}>
              {daysUntilComet === 0 ? 'ACTIVE TODAY!' : `${daysUntilComet} DAYS`}
            </Text>
            <Text style={styles.cycleSubMono}>
              {daysUntilComet === 0 ? 'Comet shards falling' : 'Target: 28th of month'}
            </Text>
          </View>

          {/* Active 6-Day Role Day */}
          <View style={styles.cycleCard}>
            <View style={styles.cycleCardHeader}>
              <Award size={14} color={COLORS.goldActive} />
              <Text style={styles.cycleCardLabel}>ACTIVE ROLE DAY</Text>
            </View>
            <Text style={styles.cycleMainMono}>{currentRole.roleInfo.role.toUpperCase()}</Text>
            <Text style={styles.cycleSubMono} numberOfLines={1}>
              {currentRole.roleInfo.dayName} · 6-Day Cycle
            </Text>
          </View>
        </View>

        {/* Role Perk Description */}
        <View style={styles.rolePerkBox}>
          <Text style={styles.rolePerkText}>
            <Text style={{ fontWeight: '800', color: COLORS.gold }}>Perk: </Text>
            {currentRole.roleInfo.perks}
          </Text>
          <Text style={styles.roleAdviceText}>
            <Text style={{ fontWeight: '800', color: COLORS.textMuted }}>Action: </Text>
            {currentRole.roleInfo.recommendation}
          </Text>
        </View>
      </View>

      {/* 12-MONTH EVENT PROFIT TIER LIST & PLAYBOOK */}
      <View style={SHARED_STYLES.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.headerTitleGroup}>
            <CalendarDays size={16} color={COLORS.goldActive} />
            <Text style={SHARED_STYLES.monoHeading}>12-MONTH EVENT PLAYBOOK</Text>
          </View>
          <View style={SHARED_STYLES.badgeTier1}>
            <Text style={SHARED_STYLES.badgeTier1Text}>PROFIT TIERS</Text>
          </View>
        </View>

        {/* Tier Filters */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 10 }]}>[ FILTER BY PROFIT TIER ]</Text>
        <View style={styles.filterPillsRow}>
          {['ALL', 'S+', 'S', 'A', 'B'].map((tier) => (
            <Pressable
              key={tier}
              style={[
                styles.tierFilterBtn,
                selectedTier === tier && styles.tierFilterBtnActive,
              ]}
              onPress={() => setSelectedTier(tier)}
            >
              <Text
                style={[
                  styles.tierFilterText,
                  selectedTier === tier && styles.tierFilterTextActive,
                ]}
              >
                {tier === 'ALL' ? 'ALL TIERS' : `${tier} TIER`}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Playstyle Filters */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 10 }]}>[ FILTER BY PLAYSTYLE ]</Text>
        <View style={styles.filterPillsRow}>
          {[
            { id: 'ALL', label: 'ALL MODES' },
            { id: 'NO_CAPITAL', label: 'GEMS / ZERO CAP' },
            { id: 'MULTI_FARM', label: 'MULTI-FARM' },
            { id: 'INVESTOR', label: 'INVESTOR' },
          ].map((style) => (
            <Pressable
              key={style.id}
              style={[
                styles.playstyleFilterBtn,
                selectedPlaystyle === style.id && styles.playstyleFilterBtnActive,
              ]}
              onPress={() => setSelectedPlaystyle(style.id)}
            >
              <Text
                style={[
                  styles.playstyleFilterText,
                  selectedPlaystyle === style.id && styles.playstyleFilterTextActive,
                ]}
              >
                {style.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Event Cards List */}
        <View style={styles.eventsList}>
          {filteredEvents.map((ev) => {
            const isTierSPlus = ev.tier === 'S+';
            const isTierS = ev.tier === 'S';

            return (
              <View key={ev.id} style={styles.eventCard}>
                <View style={styles.eventCardHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.eventMonthRow}>
                      <Text style={styles.eventMonthText}>{ev.monthName}</Text>
                      {/* Three-Tier Badge System */}
                      {isTierSPlus ? (
                        <View style={SHARED_STYLES.badgeTier1}>
                          <Text style={SHARED_STYLES.badgeTier1Text}>S+ TIER</Text>
                        </View>
                      ) : isTierS ? (
                        <View style={SHARED_STYLES.badgeTier2}>
                          <Text style={SHARED_STYLES.badgeTier2Text}>S TIER</Text>
                        </View>
                      ) : (
                        <View style={SHARED_STYLES.badgeTier3}>
                          <Text style={SHARED_STYLES.badgeTier3Text}>{ev.tier} TIER</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.eventNameText}>{ev.eventName}</Text>
                  </View>

                  <View style={styles.profitBracketBox}>
                    <Text style={styles.profitBracketLabel}>EST. PROFIT</Text>
                    <Text style={styles.profitBracketValue}>{ev.profitBracket}</Text>
                  </View>
                </View>

                {/* 2-Week Early Prep Strategy */}
                <View style={styles.strategyBlock}>
                  <Text style={styles.strategyTitle}>[ 2-WEEK EARLY PREP STRATEGY ]</Text>
                  <Text style={styles.strategyBody}>{ev.prepStrategy}</Text>
                </View>

                {/* Best Execution Method */}
                <View style={[styles.strategyBlock, { marginTop: 6 }]}>
                  <Text style={styles.strategyTitle}>[ BEST EXECUTION METHOD ]</Text>
                  <Text style={styles.strategyBody}>{ev.executionMethod}</Text>
                </View>

                {/* High Demand Items Pills */}
                <View style={styles.highDemandRow}>
                  <Text style={styles.highDemandLabel}>HIGH DEMAND:</Text>
                  <View style={styles.highDemandPills}>
                    {ev.highDemandItems.map((item, idx) => (
                      <View key={idx} style={styles.itemPill}>
                        <Text style={styles.itemPillText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  contentContainer: {
    padding: 14,
    paddingBottom: 40,
  },
  terminalBanner: {
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
    borderRadius: 8,
    padding: 14,
    marginBottom: 14,
  },
  terminalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  terminalTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  terminalTagText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '900',
    color: COLORS.badgePrimaryText,
    letterSpacing: 1,
  },
  terminalLiveText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.gold,
    letterSpacing: 1,
  },
  cycleGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  cycleCard: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 10,
  },
  cycleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  cycleCardLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.gold,
    letterSpacing: 1.1,
  },
  cycleMainMono: {
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.goldActive,
    letterSpacing: 0.5,
  },
  cycleSubMono: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  rolePerkBox: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    gap: 4,
  },
  rolePerkText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.text,
    lineHeight: 14,
  },
  roleAdviceText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    color: COLORS.textMuted,
    lineHeight: 13,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  tierFilterBtn: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingVertical: 7,
    alignItems: 'center',
  },
  tierFilterBtnActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
    borderTopColor: COLORS.pillActiveBorder,
    borderLeftColor: COLORS.pillActiveBorder,
    borderBottomColor: COLORS.pillActiveBorder,
    borderRightColor: COLORS.pillActiveBorder,
  },
  tierFilterText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.pillInactiveText,
  },
  tierFilterTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '900',
  },
  playstyleFilterBtn: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  playstyleFilterBtnActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
    borderTopColor: COLORS.pillActiveBorder,
    borderLeftColor: COLORS.pillActiveBorder,
    borderBottomColor: COLORS.pillActiveBorder,
    borderRightColor: COLORS.pillActiveBorder,
  },
  playstyleFilterText: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.pillInactiveText,
  },
  playstyleFilterTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '900',
  },
  eventsList: {
    gap: 12,
    marginTop: 8,
  },
  eventCard: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
  },
  eventCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  eventMonthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  eventMonthText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  eventNameText: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.5,
  },
  profitBracketBox: {
    alignItems: 'flex-end',
  },
  profitBracketLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    color: COLORS.textDim,
  },
  profitBracketValue: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.goldActive,
    marginTop: 2,
  },
  strategyBlock: {
    backgroundColor: COLORS.card,
    borderRadius: 6,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  strategyTitle: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 1.1,
    marginBottom: 2,
  },
  strategyBody: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    color: COLORS.text,
    lineHeight: 14,
  },
  highDemandRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.slotBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  highDemandLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textDim,
  },
  highDemandPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  itemPill: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemPillText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textMuted,
  },
});
