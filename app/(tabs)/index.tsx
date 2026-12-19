import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Sprout,
  Clock,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  Zap,
  Fuel,
  Sparkles,
  Layers,
  Bell,
} from 'lucide-react-native';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../../src/constants/theme';
import {
  FARMABLES,
  FARMABLE_CROPS,
  PROVIDERS,
  findTimerItem,
  INITIAL_WORLD_TIMERS,
} from '../../src/constants/gtData';
import { FarmBuffs, WorldTimer } from '../../src/types';
import { calculateFarmProfit, formatCountdown } from '../../src/utils/calculations';
import {
  scheduleHarvestAlerts,
  cancelHarvestAlerts,
  toggleTimerAdvanceAlert,
} from '../../src/utils/notifications';

const ASYNC_TIMERS_KEY = '@xycui_world_timers';

export default function FarmsScreen() {
  // Selected Farmable for Calculator
  const [selectedFarmableId, setSelectedFarmableId] = useState<string>('lgrid');
  const [treeInput, setTreeInput] = useState<string>('2640');
  const [cycles, setCycles] = useState<number>(1);
  const [gemRateInput, setGemRateInput] = useState<string>('2000');

  // Buffs state
  const [buffs, setBuffs] = useState<FarmBuffs>({
    harvesterOfSorrows: true,
    atow: true,
    buddysBlockHead: false,
    farmerRoleLevel: 3,
  });

  // World Timers state
  const [worldTimers, setWorldTimers] = useState<WorldTimer[]>([]);
  const [newWorldName, setNewWorldName] = useState<string>('');
  const [newFarmableId, setNewFarmableId] = useState<string>('lgrid');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [enableAdvanceAlert, setEnableAdvanceAlert] = useState<boolean>(true);
  const [, setTick] = useState<number>(0);

  // Load / initialize timers from AsyncStorage
  useEffect(() => {
    async function loadTimers() {
      try {
        const stored = await AsyncStorage.getItem(ASYNC_TIMERS_KEY);
        if (stored) {
          setWorldTimers(JSON.parse(stored));
        } else {
          setWorldTimers(INITIAL_WORLD_TIMERS);
          await AsyncStorage.setItem(ASYNC_TIMERS_KEY, JSON.stringify(INITIAL_WORLD_TIMERS));
        }
      } catch {
        setWorldTimers(INITIAL_WORLD_TIMERS);
      }
    }
    loadTimers();
  }, []);

  // Live second-by-second ticker for countdown clocks
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Save timers helper
  const saveTimers = async (newTimers: WorldTimer[]) => {
    setWorldTimers(newTimers);
    try {
      await AsyncStorage.setItem(ASYNC_TIMERS_KEY, JSON.stringify(newTimers));
    } catch {
      // storage failed
    }
  };

  const selectedFarmable = useMemo(() => {
    return FARMABLES.find((f) => f.id === selectedFarmableId) || FARMABLES[0];
  }, [selectedFarmableId]);

  const treeCount = parseInt(treeInput, 10) || 0;
  const gemRate = parseInt(gemRateInput, 10) || 2000;

  // Calculation Results
  const calcResult = useMemo(() => {
    return calculateFarmProfit(selectedFarmable, treeCount, cycles, buffs, gemRate);
  }, [selectedFarmable, treeCount, cycles, buffs, gemRate]);

  const farmableCrops = useMemo(() => {
    return FARMABLE_CROPS.filter((f) => !f.isProvider);
  }, []);

  interface CropGroup {
    cropName: string;
    farmableId: string;
    timers: WorldTimer[];
  }

  const groupedTimers = useMemo<CropGroup[]>(() => {
    const groupsMap = new Map<string, CropGroup>();

    worldTimers.forEach((timer) => {
      const item = findTimerItem(timer.farmableId || '');
      const cropName = timer.cropName || timer.farmableName || item?.name || 'Unknown Crop';
      const farmableId = timer.farmableId || item?.id || 'lgrid';

      if (!groupsMap.has(cropName)) {
        groupsMap.set(cropName, {
          cropName,
          farmableId,
          timers: [],
        });
      }
      groupsMap.get(cropName)!.timers.push(timer);
    });

    return Array.from(groupsMap.values());
  }, [worldTimers]);

  // Timers actions
  const handleAddWorld = async () => {
    const trimmed = newWorldName.trim().toUpperCase();
    if (!trimmed) {
      if (Platform.OS === 'web') {
        window.alert('Please enter a world name');
      } else {
        Alert.alert('Missing Name', 'Please enter a world name.');
      }
      return;
    }

    const timerItem = findTimerItem(newFarmableId) || FARMABLE_CROPS[0];
    const now = Date.now();
    const readyAt = now + timerItem.growTimeSeconds * 1000;
    const newId = `wt-${Date.now()}`;

    const alerts = await scheduleHarvestAlerts(
      {
        id: newId,
        name: trimmed,
        cropName: timerItem.name,
        readyAt,
      },
      enableAdvanceAlert
    );

    const newEntry: WorldTimer = {
      id: newId,
      name: trimmed,
      cropName: timerItem.name,
      rarity: timerItem.rarity ?? 0,
      plantedAt: now,
      readyAt,
      isReady: false,
      alerts,
      worldName: trimmed,
      farmableId: timerItem.id,
      farmableName: timerItem.name,
      notes: timerItem.dropNote
        ? `${timerItem.growTimeDisplay} · ${timerItem.dropNote}`
        : `${timerItem.growTimeStr} cycle`,
    };

    const updated = [newEntry, ...worldTimers];
    saveTimers(updated);
    setNewWorldName('');
    setShowAddForm(false);
  };

  const handleRestartTimer = async (id: string) => {
    const timerToRestart = worldTimers.find((t) => t.id === id);
    if (timerToRestart?.alerts) {
      await cancelHarvestAlerts(timerToRestart.alerts);
    }

    const now = Date.now();
    const updated = await Promise.all(
      worldTimers.map(async (t) => {
        if (t.id === id) {
          const timerItem = findTimerItem(t.farmableId || '') || selectedFarmable;
          const readyAt = now + timerItem.growTimeSeconds * 1000;
          const hadAdvanceAlert = !!t.alerts?.advanceNotificationId;

          const alerts = await scheduleHarvestAlerts(
            {
              id: t.id,
              name: t.name || t.worldName || '',
              cropName: t.cropName || t.farmableName || timerItem.name,
              readyAt,
            },
            hadAdvanceAlert
          );

          return {
            ...t,
            plantedAt: now,
            readyAt,
            isReady: false,
            alerts,
          };
        }
        return t;
      })
    );
    saveTimers(updated);
  };

  const handleMarkReady = async (id: string) => {
    const timerToMark = worldTimers.find((t) => t.id === id);
    if (timerToMark?.alerts) {
      await cancelHarvestAlerts(timerToMark.alerts);
    }
    const updated = worldTimers.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          readyAt: Date.now() - 1000,
          isReady: true,
          alerts: undefined,
        };
      }
      return t;
    });
    saveTimers(updated);
  };

  const handleDeleteTimer = async (id: string) => {
    const timerToDelete = worldTimers.find((t) => t.id === id);
    if (timerToDelete?.alerts) {
      await cancelHarvestAlerts(timerToDelete.alerts);
    }
    const updated = worldTimers.filter((t) => t.id !== id);
    saveTimers(updated);
  };

  const handleToggleAdvanceAlert = async (id: string) => {
    const timer = worldTimers.find((t) => t.id === id);
    if (!timer) return;

    const hasAdvance = !!timer.alerts?.advanceNotificationId;
    const updatedTimer = await toggleTimerAdvanceAlert(timer, hasAdvance);

    const updated = worldTimers.map((t) => (t.id === id ? updatedTimer : t));
    saveTimers(updated);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* SECTION 1: SEED & BUFF PROFIT CALCULATOR */}
      <View style={SHARED_STYLES.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.headerTitleGroup}>
            <Sprout size={16} color={COLORS.text} />
            <Text style={SHARED_STYLES.monoHeading}>SEED & BUFF ENGINE</Text>
          </View>
          <View style={SHARED_STYLES.badgeTier1}>
            <Text style={SHARED_STYLES.badgeTier1Text}>PROFIT OPTIMIZER</Text>
          </View>
        </View>

        {/* Horizontal Farmable Pills */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 12 }]}>[ SELECT FARMABLE CROP ]</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropPillsContainer}>
          {FARMABLE_CROPS.filter((f) => !f.isProvider).map((farmable) => {
            const isSelected = farmable.id === selectedFarmableId;
            return (
              <Pressable
                key={farmable.id}
                onPress={() => setSelectedFarmableId(farmable.id)}
                style={[
                  styles.cropPill,
                  isSelected ? styles.cropPillSelected : styles.cropPillUnselected,
                ]}
              >
                <Text style={[styles.cropPillText, isSelected && styles.cropPillTextSelected]}>
                  {farmable.name}
                </Text>
                <Text style={[styles.cropPillSub, isSelected && styles.cropPillSubSelected]}>
                  {farmable.growTimeDisplay ?? farmable.displayLabel ?? `R${farmable.rarity} · ${farmable.growTimeStr.split(' ')[0]}`}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Tree Count Presets & Numeric Input */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>[ STARTING TREES ]</Text>
        <View style={styles.inputPresetRow}>
          <Pressable
            style={[styles.presetButton, treeInput === '2640' && styles.presetButtonActive]}
            onPress={() => setTreeInput('2640')}
          >
            <Text style={[styles.presetButtonText, treeInput === '2640' && styles.presetButtonTextActive]}>
              2,640 DIRT
            </Text>
          </Pressable>
          <Pressable
            style={[styles.presetButton, treeInput === '2720' && styles.presetButtonActive]}
            onPress={() => setTreeInput('2720')}
          >
            <Text style={[styles.presetButtonText, treeInput === '2720' && styles.presetButtonTextActive]}>
              2,720 PLAT
            </Text>
          </Pressable>
          <View style={styles.customInputWrapper}>
            <TextInput
              style={styles.treeNumericInput}
              keyboardType="numeric"
              value={treeInput}
              onChangeText={setTreeInput}
              placeholder="Custom"
              placeholderTextColor={COLORS.textDim}
            />
          </View>
        </View>

        {/* Multi-Cycle Stepper */}
        <View style={styles.stepperContainer}>
          <View>
            <Text style={styles.stepperLabel}>FARMING CYCLES</Text>
            <Text style={styles.stepperSub}>Compound seed & gem projection</Text>
          </View>
          <View style={styles.stepperControls}>
            <Pressable
              style={styles.stepperBtn}
              onPress={() => setCycles((c) => Math.max(1, c - 1))}
            >
              <Text style={styles.stepperBtnText}>-</Text>
            </Pressable>
            <View style={styles.stepperValueBox}>
              <Text style={styles.stepperValueText}>{cycles}x</Text>
            </View>
            <Pressable
              style={styles.stepperBtn}
              onPress={() => setCycles((c) => Math.min(25, c + 1))}
            >
              <Text style={styles.stepperBtnText}>+</Text>
            </Pressable>
          </View>
        </View>

        {/* Buff Toggles Grid */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>[ HARVEST & DROP BUFFS ]</Text>
        <View style={styles.buffsGrid}>
          {/* Harvester of Sorrows */}
          <Pressable
            style={[styles.buffCard, buffs.harvesterOfSorrows && styles.buffCardActive]}
            onPress={() => setBuffs((b) => ({ ...b, harvesterOfSorrows: !b.harvesterOfSorrows }))}
          >
            <View style={styles.buffRow}>
              <Fuel size={14} color={buffs.harvesterOfSorrows ? COLORS.gold : COLORS.textMuted} />
              <Text style={[styles.buffTitle, buffs.harvesterOfSorrows && styles.buffTitleActive]}>
                Harvester of Sorrows
              </Text>
            </View>
            <Text style={[styles.buffDesc, buffs.harvesterOfSorrows && styles.buffDescActive]}>
              +10% blocks · -1 Fuel/220 trees
            </Text>
          </Pressable>

          {/* ATOW */}
          <Pressable
            style={[styles.buffCard, buffs.atow && styles.buffCardActive]}
            onPress={() => setBuffs((b) => ({ ...b, atow: !b.atow }))}
          >
            <View style={styles.buffRow}>
              <Sparkles size={14} color={buffs.atow ? COLORS.gold : COLORS.textMuted} />
              <Text style={[styles.buffTitle, buffs.atow && styles.buffTitleActive]}>
                ATOW Totem
              </Text>
            </View>
            <Text style={[styles.buffDesc, buffs.atow && styles.buffDescActive]}>
              +2.5% bonus seed retention
            </Text>
          </Pressable>

          {/* Buddy's Block Head */}
          <Pressable
            style={[styles.buffCard, buffs.buddysBlockHead && styles.buffCardActive]}
            onPress={() => setBuffs((b) => ({ ...b, buddysBlockHead: !b.buddysBlockHead }))}
          >
            <View style={styles.buffRow}>
              <Layers size={14} color={buffs.buddysBlockHead ? COLORS.gold : COLORS.textMuted} />
              <Text style={[styles.buffTitle, buffs.buddysBlockHead && styles.buffTitleActive]}>
                Buddy Head
              </Text>
            </View>
            <Text style={[styles.buffDesc, buffs.buddysBlockHead && styles.buffDescActive]}>
              +2% block retention
            </Text>
          </Pressable>

          {/* Farmer Role Level (0-5) */}
          <View style={styles.buffCardStatic}>
            <View style={styles.buffRow}>
              <Zap size={14} color={COLORS.text} />
              <Text style={styles.buffTitle}>Farmer Role</Text>
            </View>
            <View style={styles.roleLevelSelector}>
              {[0, 1, 2, 3, 4, 5].map((lvl) => (
                <Pressable
                  key={lvl}
                  onPress={() => setBuffs((b) => ({ ...b, farmerRoleLevel: lvl }))}
                  style={[
                    styles.roleLevelPill,
                    buffs.farmerRoleLevel === lvl && styles.roleLevelPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.roleLevelPillText,
                      buffs.farmerRoleLevel === lvl && styles.roleLevelPillTextActive,
                    ]}
                  >
                    L{lvl}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* OUTPUT: MONOSPACE BENTO GRID */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 18 }]}>[ CALCULATED PROJECTIONS ]</Text>
        <View style={styles.bentoGrid}>
          {/* Expected Blocks */}
          <View style={styles.bentoItem}>
            <Text style={styles.bentoLabel}>TOTAL BLOCKS</Text>
            <Text style={styles.bentoValue}>{calcResult.expectedBlocks.toLocaleString()}</Text>
            <Text style={styles.bentoSub}>~{(calcResult.expectedBlocks / (calcResult.treesPlanted * cycles)).toFixed(2)} / tree</Text>
          </View>

          {/* Expected Seeds */}
          <View style={styles.bentoItem}>
            <Text style={styles.bentoLabel}>SEEDS RETURNED</Text>
            <Text style={styles.bentoValue}>{calcResult.expectedSeeds.toLocaleString()}</Text>
            <View style={SHARED_STYLES.badgeSurplus}>
              <Text style={SHARED_STYLES.badgeSurplusText}>
                +{calcResult.netSeedSurplus.toLocaleString()} SURPLUS
              </Text>
            </View>
          </View>

          {/* Total Gems */}
          <View style={styles.bentoItem}>
            <Text style={styles.bentoLabel}>TOTAL GEMS</Text>
            <Text style={styles.bentoValue}>{calcResult.totalGems.toLocaleString()}</Text>
            <Text style={styles.bentoSub}>Harvest + Smash yield</Text>
          </View>

          {/* Fuel Packs */}
          <View style={styles.bentoItem}>
            <Text style={styles.bentoLabel}>FUEL PACKS</Text>
            <Text style={styles.bentoValue}>{calcResult.fuelPacksUsed}</Text>
            <Text style={styles.bentoSub}>Cost: ~{calcResult.fuelCostWl.toFixed(1)} WLs</Text>
          </View>

          {/* Net Profit Banner (Double Width) */}
          <View style={[styles.bentoItem, styles.bentoItemFull]}>
            <View style={styles.profitHeaderRow}>
              <View>
                <Text style={styles.bentoLabel}>ESTIMATED NET PROFIT</Text>
                <Text style={styles.bentoSub}>Gems (@{gemRate}/WL) + Surplus Seeds - Fuel</Text>
              </View>
              <View style={SHARED_STYLES.badgeTier1}>
                <Text style={SHARED_STYLES.badgeTier1Text}>NET RETURN</Text>
              </View>
            </View>
            <View style={styles.profitFiguresRow}>
              <View>
                <Text style={styles.profitLargeMono}>+{calcResult.netProfitWl.toLocaleString()} WL</Text>
                <Text style={styles.profitDlMono}>≈ {calcResult.netProfitDl.toFixed(2)} Diamond Locks</Text>
              </View>
              <View style={styles.gemPackRateBox}>
                <Text style={styles.gemPackRateLabel}>Pack Ratio:</Text>
                <TextInput
                  style={styles.gemRateInput}
                  keyboardType="numeric"
                  value={gemRateInput}
                  onChangeText={setGemRateInput}
                />
                <Text style={styles.gemPackRateUnit}>gems/WL</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* SECTION 2: MULTI-WORLD HARVEST & PROVIDER TIMER PAD */}
      <View style={SHARED_STYLES.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.headerTitleGroup}>
            <Clock size={16} color={COLORS.text} />
            <Text style={SHARED_STYLES.monoHeading}>WORLD HARVEST TIMERS</Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              SHARED_STYLES.secondaryButton,
              pressed && { opacity: 0.8 },
            ]}
            onPress={() => setShowAddForm(!showAddForm)}
          >
            <Plus size={14} color={COLORS.text} />
            <Text style={SHARED_STYLES.secondaryButtonText}>{showAddForm ? 'CANCEL' : 'ADD WORLD'}</Text>
          </Pressable>
        </View>

        {/* Add World Form */}
        {showAddForm && (
          <View style={styles.addFormContainer}>
            <Text style={SHARED_STYLES.sectionLabel}>[ REGISTER NEW FARM WORLD ]</Text>
            <TextInput
              style={styles.textInput}
              placeholder="World Name (e.g. LGRID02)"
              placeholderTextColor={COLORS.textDim}
              value={newWorldName}
              onChangeText={setNewWorldName}
              autoCapitalize="characters"
            />
            <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 10 }]}>[ ASSIGN CROP / PROVIDER ]</Text>

            {/* Sub-category: Crops */}
            <View style={styles.assignCategoryHeaderRow}>
              <Text style={styles.assignCategorySubLabel}>FARMABLE CROPS</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropPillsContainer}>
              {farmableCrops.map((f) => {
                const isSelected = newFarmableId === f.id;
                return (
                  <Pressable
                    key={f.id}
                    style={[
                      styles.cropPill,
                      isSelected ? styles.cropPillSelected : styles.cropPillUnselected,
                    ]}
                    onPress={() => setNewFarmableId(f.id)}
                  >
                    <Text style={[styles.cropPillText, isSelected && styles.cropPillTextSelected]}>
                      {f.name}
                    </Text>
                    <Text style={[styles.cropPillSub, isSelected && styles.cropPillSubSelected]}>
                      {f.growTimeDisplay ?? f.displayLabel ?? f.growTimeStr}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Subtle Divider */}
            <View style={styles.assignDivider} />

            {/* Sub-category: Providers */}
            <View style={styles.assignCategoryHeaderRow}>
              <Text style={styles.assignCategorySubLabel}>DAILY & EVENT PROVIDERS</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cropPillsContainer}>
              {PROVIDERS.map((f) => {
                const isSelected = newFarmableId === f.id;
                return (
                  <Pressable
                    key={f.id}
                    style={[
                      styles.cropPill,
                      isSelected ? styles.cropPillSelected : styles.cropPillUnselected,
                    ]}
                    onPress={() => setNewFarmableId(f.id)}
                  >
                    <Text style={[styles.cropPillText, isSelected && styles.cropPillTextSelected]}>
                      {f.name}
                    </Text>
                    <Text style={[styles.cropPillSub, isSelected && styles.cropPillSubSelected]}>
                      {f.growTimeDisplay}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* 15-Minute Advance Notification Toggle */}
            <Pressable
              style={[
                styles.advanceAlertToggleBox,
                enableAdvanceAlert && styles.advanceAlertToggleBoxActive,
              ]}
              onPress={() => setEnableAdvanceAlert(!enableAdvanceAlert)}
            >
              <View style={styles.advanceAlertLeft}>
                <Bell size={15} color={enableAdvanceAlert ? COLORS.text : COLORS.textDim} />
                <View>
                  <Text
                    style={[
                      styles.advanceAlertTitle,
                      enableAdvanceAlert && styles.advanceAlertTitleActive,
                    ]}
                  >
                    15-MINUTE ADVANCE WARNING
                  </Text>
                  <Text style={styles.advanceAlertSubtitle}>
                    Notify 15 minutes before world crop is ready to harvest
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.advanceAlertStatusPill,
                  enableAdvanceAlert
                    ? styles.advanceAlertStatusPillActive
                    : styles.advanceAlertStatusPillInactive,
                ]}
              >
                <Text
                  style={[
                    styles.advanceAlertStatusText,
                    enableAdvanceAlert && styles.advanceAlertStatusTextActive,
                  ]}
                >
                  {enableAdvanceAlert ? 'ENABLED' : 'DISABLED'}
                </Text>
              </View>
            </Pressable>

            <View style={styles.addFormActionButtonsRow}>
              <Pressable
                style={({ pressed }) => [
                  SHARED_STYLES.secondaryButton,
                  { flex: 1 },
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => setShowAddForm(false)}
              >
                <Text style={SHARED_STYLES.secondaryButtonText}>CANCEL</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  SHARED_STYLES.primaryButton,
                  { flex: 2 },
                  pressed && { opacity: 0.8 },
                ]}
                onPress={handleAddWorld}
              >
                <CheckCircle2 size={16} color={COLORS.invertedText} />
                <Text style={SHARED_STYLES.primaryButtonText}>START WORLD TIMER</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Grouped World Cards List */}
        {groupedTimers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>NO ACTIVE FARM WORLDS</Text>
            <Text style={styles.emptySub}>Add a world above to track crop growth and harvest cycles.</Text>
          </View>
        ) : (
          <View style={styles.cropGroupsList}>
            {groupedTimers.map((group) => (
              <View key={group.cropName} style={styles.cropGroupCard}>
                {/* Group Header Bar */}
                <View style={styles.cropGroupHeader}>
                  <View style={styles.cropGroupHeaderTitleRow}>
                    <Text style={styles.cropGroupGlyph}>◆</Text>
                    <Text style={styles.cropGroupTitle}>{group.cropName.toUpperCase()}</Text>
                  </View>
                  <View style={styles.cropGroupHeaderActions}>
                    <View style={styles.cropWorldCountBadge}>
                      <Text style={styles.cropWorldCountText}>
                        {group.timers.length} {group.timers.length === 1 ? 'ACTIVE WORLD' : 'ACTIVE WORLDS'}
                      </Text>
                    </View>
                    <Pressable
                      style={({ pressed }) => [
                        styles.quickAddTrigger,
                        pressed && { opacity: 0.75, backgroundColor: COLORS.surfaceElevated },
                      ]}
                      onPress={() => {
                        setNewFarmableId(group.farmableId);
                        setShowAddForm(true);
                      }}
                      hitSlop={6}
                    >
                      <Plus size={11} color={COLORS.text} />
                      <Text style={styles.quickAddTriggerText}>ADD WORLD</Text>
                    </Pressable>
                  </View>
                </View>

                {/* Nested Farm World Cards */}
                <View style={styles.cropGroupRows}>
                  {group.timers.map((timerItem, index) => {
                    const { formatted, isReady, progress } = formatCountdown(
                      timerItem.plantedAt,
                      timerItem.readyAt
                    );

                    return (
                      <View
                        key={timerItem.id}
                        style={[styles.farmRowCard, index > 0 && styles.farmRowBorderTop]}
                      >
                        {/* Top Line: World Name + Status Badge + Time Remaining */}
                        <View style={styles.farmRowTop}>
                          <View style={styles.farmRowWorldInfo}>
                            <Text style={styles.farmRowWorldName}>
                              {timerItem.name || timerItem.worldName}
                            </Text>
                            <View style={isReady ? SHARED_STYLES.badgeTier1 : SHARED_STYLES.badgeTier2}>
                              <Text
                                style={
                                  isReady
                                    ? SHARED_STYLES.badgeTier1Text
                                    : SHARED_STYLES.badgeTier2Text
                                }
                              >
                                {isReady ? 'READY' : 'GROWING'}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.farmRowTimeBox}>
                            <Text style={styles.farmRowTimeLabel}>TIME: </Text>
                            <Text style={styles.farmRowTimeValue}>{formatted}</Text>
                          </View>
                        </View>

                        {/* Middle Line: Progress Bar Track + Percentage */}
                        <View style={styles.farmRowProgressRow}>
                          <View style={styles.farmRowProgressTrack}>
                            <View
                              style={[
                                styles.farmRowProgressFill,
                                {
                                  width: `${Math.round(progress * 100)}%`,
                                  backgroundColor: isReady ? COLORS.invertedBg : COLORS.text,
                                },
                              ]}
                            />
                          </View>
                          <Text
                            style={[
                              styles.farmRowPercentText,
                              isReady && styles.farmRowPercentReady,
                            ]}
                          >
                            {Math.round(progress * 100)}%
                          </Text>
                        </View>

                        {/* Bottom Line: Optional Notes + Action Buttons */}
                        <View style={styles.farmRowActionsRow}>
                          {timerItem.notes ? (
                            <Text style={styles.farmRowNotes} numberOfLines={1}>
                              {`// ${timerItem.notes}`}
                            </Text>
                          ) : (
                            <View style={{ flex: 1 }} />
                          )}
                          <View style={styles.farmRowButtonCluster}>
                            {/* 15m Advance Alert Toggle */}
                            <Pressable
                              style={({ pressed }) => [
                                styles.farmAlertBtn,
                                timerItem.alerts?.advanceNotificationId
                                  ? styles.farmAlertBtnActive
                                  : styles.farmAlertBtnInactive,
                                pressed && { opacity: 0.75 },
                              ]}
                              onPress={() => handleToggleAdvanceAlert(timerItem.id)}
                              hitSlop={6}
                            >
                              <Bell
                                size={11}
                                color={
                                  timerItem.alerts?.advanceNotificationId
                                    ? COLORS.invertedText
                                    : COLORS.textDim
                                }
                              />
                              <Text
                                style={[
                                  styles.farmAlertBtnText,
                                  timerItem.alerts?.advanceNotificationId &&
                                    styles.farmAlertBtnTextActive,
                                ]}
                              >
                                15M
                              </Text>
                            </Pressable>

                            <Pressable
                              style={({ pressed }) => [
                                styles.farmActionBtn,
                                pressed && { opacity: 0.75 },
                              ]}
                              onPress={() => handleRestartTimer(timerItem.id)}
                            >
                              <RotateCcw size={12} color={COLORS.text} />
                              <Text style={styles.farmActionBtnText}>REPLANT</Text>
                            </Pressable>

                            {isReady ? (
                              <Pressable
                                style={({ pressed }) => [
                                  styles.farmActionBtn,
                                  styles.farmActionBtnActive,
                                  pressed && { opacity: 0.75 },
                                ]}
                                onPress={() => handleRestartTimer(timerItem.id)}
                              >
                                <CheckCircle2 size={12} color={COLORS.invertedText} />
                                <Text style={styles.farmActionBtnTextActive}>HARVEST</Text>
                              </Pressable>
                            ) : (
                              <Pressable
                                style={({ pressed }) => [
                                  styles.farmActionBtn,
                                  styles.farmActionBtnActive,
                                  pressed && { opacity: 0.75 },
                                ]}
                                onPress={() => handleMarkReady(timerItem.id)}
                              >
                                <Zap size={12} color={COLORS.invertedText} />
                                <Text style={styles.farmActionBtnTextActive}>READY</Text>
                              </Pressable>
                            )}

                            <Pressable
                              style={({ pressed }) => [
                                styles.farmDeleteBtn,
                                pressed && { opacity: 0.6 },
                              ]}
                              onPress={() => handleDeleteTimer(timerItem.id)}
                              hitSlop={8}
                            >
                              <Trash2 size={14} color={COLORS.textDim} />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cropPillsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  cropPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  cropPillSelected: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  cropPillUnselected: {
    backgroundColor: COLORS.slotBg,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
  },
  cropPillText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.pillInactiveText,
  },
  cropPillTextSelected: {
    color: COLORS.textGold,
    fontWeight: '800',
  },
  cropPillSub: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    marginTop: 2,
  },
  cropPillSubSelected: {
    color: COLORS.text,
    fontWeight: '700',
  },
  inputPresetRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  presetButton: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetButtonActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  presetButtonText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  presetButtonTextActive: {
    color: COLORS.textGold,
    fontWeight: '800',
  },
  customInputWrapper: {
    flex: 1,
  },
  treeNumericInput: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  stepperLabel: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  stepperSub: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepperBtn: {
    width: 32,
    height: 32,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.gold,
  },
  stepperValueBox: {
    minWidth: 44,
    alignItems: 'center',
  },
  stepperValueText: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },
  buffsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  buffCard: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.slotBg,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 10,
  },
  buffCardActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  buffCardStatic: {
    flexBasis: '48%',
    flexGrow: 1,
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
  buffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  buffTitle: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.pillInactiveText,
  },
  buffTitleActive: {
    color: COLORS.textGold,
    fontWeight: '800',
  },
  buffDesc: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
  },
  buffDescActive: {
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  roleLevelSelector: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 6,
  },
  roleLevelPill: {
    flex: 1,
    paddingVertical: 4,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 4,
    alignItems: 'center',
  },
  roleLevelPillActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  roleLevelPillText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textDim,
  },
  roleLevelPillTextActive: {
    color: COLORS.gold,
    fontWeight: '800',
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bentoItem: {
    flexBasis: '48%',
    flexGrow: 1,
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
  bentoItemFull: {
    flexBasis: '100%',
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
  },
  bentoLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: COLORS.gold,
    marginBottom: 4,
  },
  bentoValue: {
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  bentoSub: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
  },
  profitHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  profitFiguresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  profitLargeMono: {
    fontFamily: MONO_FONT,
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.badgeSurplusText,
    letterSpacing: 0.5,
  },
  profitDlMono: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textGold,
    marginTop: 2,
  },
  gemPackRateBox: {
    alignItems: 'flex-end',
  },
  gemPackRateLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
  },
  gemRateInput: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
    width: 60,
    marginTop: 2,
  },
  gemPackRateUnit: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
    marginTop: 1,
  },
  addFormContainer: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  assignCategoryHeaderRow: {
    marginTop: 8,
    marginBottom: 4,
  },
  assignCategorySubLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: COLORS.gold,
  },
  assignDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  textInput: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: MONO_FONT,
    fontSize: 12,
    color: COLORS.text,
  },
  addFormActionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  cropGroupsList: {
    gap: 12,
    marginTop: 10,
  },
  cropGroupCard: {
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    overflow: 'hidden',
  },
  cropGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.slotBorder,
  },
  cropGroupHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 8,
  },
  cropGroupGlyph: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.gold,
  },
  cropGroupTitle: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.8,
  },
  cropGroupHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cropWorldCountBadge: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  cropWorldCountText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.6,
  },
  quickAddTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  quickAddTriggerText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.badgePrimaryText,
    letterSpacing: 0.5,
  },
  cropGroupRows: {
    backgroundColor: COLORS.cardInner,
  },
  farmRowCard: {
    padding: 12,
    gap: 8,
  },
  farmRowBorderTop: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  farmRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  farmRowWorldInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  farmRowWorldName: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.8,
  },
  farmRowTimeBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  farmRowTimeLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textDim,
    letterSpacing: 0.6,
  },
  farmRowTimeValue: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  farmRowProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  farmRowProgressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.cardInner,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: COLORS.slotBorder,
  },
  farmRowProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  farmRowPercentText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    minWidth: 36,
    textAlign: 'right',
  },
  farmRowPercentReady: {
    color: COLORS.badgeSurplusText,
  },
  farmRowActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  farmRowNotes: {
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    marginRight: 6,
  },
  farmRowButtonCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 'auto',
  },
  farmActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
  },
  farmActionBtnActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  farmActionBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.4,
  },
  farmActionBtnTextActive: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.4,
  },
  farmDeleteBtn: {
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cardInner,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderStyle: 'dashed',
    marginVertical: 8,
  },
  emptyTitle: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  emptySub: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textDim,
    textAlign: 'center',
  },
  advanceAlertToggleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
  },
  advanceAlertToggleBoxActive: {
    borderColor: COLORS.border,
  },
  advanceAlertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  advanceAlertTitle: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 0.6,
  },
  advanceAlertTitleActive: {
    color: COLORS.text,
  },
  advanceAlertSubtitle: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
    marginTop: 1,
  },
  advanceAlertStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    borderWidth: 1,
  },
  advanceAlertStatusPillActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  advanceAlertStatusPillInactive: {
    backgroundColor: COLORS.cardInner,
    borderColor: COLORS.border,
  },
  advanceAlertStatusText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.textDim,
    letterSpacing: 0.5,
  },
  advanceAlertStatusTextActive: {
    color: COLORS.gold,
  },
  farmAlertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 5,
    borderWidth: 1,
  },
  farmAlertBtnActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE072',
    borderLeftColor: '#FFE072',
    borderBottomColor: '#B2881E',
    borderRightColor: '#B2881E',
  },
  farmAlertBtnInactive: {
    backgroundColor: COLORS.cardInner,
    borderColor: COLORS.slotBorder,
  },
  farmAlertBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textDim,
    letterSpacing: 0.4,
  },
  farmAlertBtnTextActive: {
    color: COLORS.gold,
    fontWeight: '800',
  },
});
