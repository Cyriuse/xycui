import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
} from 'react-native';
import {
  Hammer,
  Search,
  GitBranch,
  Layers,
  FlaskConical,
  Sparkles,
  Scissors,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react-native';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../../src/constants/theme';
import { MASS_CRAFT_PRESETS, THREE_SLOT_RECIPES } from '../../src/constants/gtData';
import { MassCraftPlan, SplicingNode, ThreeSlotCategory } from '../../src/types';

export default function CraftScreen() {
  // Mass Production Planner State
  const [selectedPresetId, setSelectedPresetId] = useState<string>('displayblock');
  const [targetQuantityInput, setTargetQuantityInput] = useState<string>('2600');
  const [seedLossBuffer, setSeedLossBuffer] = useState<number>(5); // 0%, 5%, 10%

  // 3-Slot Recipe Book State
  const [recipeCategory, setRecipeCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedPreset: MassCraftPlan = useMemo(() => {
    return (
      MASS_CRAFT_PRESETS.find((p) => p.id === selectedPresetId) ||
      MASS_CRAFT_PRESETS[0]
    );
  }, [selectedPresetId]);

  const targetQty = parseInt(targetQuantityInput, 10) || 2600;
  const bufferMultiplier = 1 + seedLossBuffer / 100;

  // Recalculate base seed costs with target quantity and seed loss buffer
  const calculatedBaseSeeds = useMemo(() => {
    const scale = targetQty / 2600;
    return selectedPreset.baseSeedsList.map((seed) => {
      const bufferedQty = Math.ceil(seed.quantity * scale * bufferMultiplier);
      const scaledCost = Math.ceil(seed.costWl * scale * bufferMultiplier);
      return {
        name: seed.name,
        quantity: bufferedQty,
        costWl: scaledCost,
      };
    });
  }, [selectedPreset, targetQty, bufferMultiplier]);

  const totalSeedCost = useMemo(() => {
    return calculatedBaseSeeds.reduce((sum, item) => sum + item.costWl, 0);
  }, [calculatedBaseSeeds]);

  const estimatedRevenue = useMemo(() => {
    return Math.round(targetQty * selectedPreset.marketPriceWl);
  }, [targetQty, selectedPreset.marketPriceWl]);

  const netProfitWl = Math.round(estimatedRevenue - totalSeedCost);
  const netProfitDl = (netProfitWl / 100).toFixed(2);
  const roiPercent = totalSeedCost > 0 ? ((netProfitWl / totalSeedCost) * 100).toFixed(1) : '0';

  // Filter 3-Slot Recipes
  const filteredRecipes = useMemo(() => {
    return THREE_SLOT_RECIPES.filter((recipe) => {
      const matchesCategory =
        recipeCategory === 'ALL' || recipe.category === recipeCategory;
      const matchesSearch =
        recipe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.slot1.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.slot2.toLowerCase().includes(searchQuery.toLowerCase()) ||
        recipe.slot3.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [recipeCategory, searchQuery]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* SECTION 1: REVERSE MASS PRODUCTION & SPLICING TREE PLANNER */}
      <View style={SHARED_STYLES.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.headerTitleGroup}>
            <GitBranch size={16} color={COLORS.text} />
            <Text style={SHARED_STYLES.monoHeading}>REVERSE SPLICING PLANNER</Text>
          </View>
          <View style={SHARED_STYLES.badgeTier1}>
            <Text style={SHARED_STYLES.badgeTier1Text}>MASS TREE</Text>
          </View>
        </View>

        {/* Target Item Selector Pills */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 10 }]}>[ SELECT TARGET MASS ITEM ]</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPills}>
          {MASS_CRAFT_PRESETS.map((preset) => {
            const isSelected = preset.id === selectedPresetId;
            return (
              <Pressable
                key={preset.id}
                onPress={() => setSelectedPresetId(preset.id)}
                style={[
                  styles.presetPill,
                  isSelected ? styles.presetPillActive : styles.presetPillInactive,
                ]}
              >
                <Text style={[styles.presetPillTitle, isSelected && styles.presetPillTitleActive]}>
                  {preset.name}
                </Text>
                <Text style={[styles.presetPillSub, isSelected && styles.presetPillSubActive]}>
                  Rarity {preset.rarity} · Tier {preset.tier}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Inputs: Target Quantity & Seed Loss Buffer */}
        <View style={styles.inputsRow}>
          <View style={{ flex: 1.2 }}>
            <Text style={styles.inputLabel}>TARGET BLOCKS</Text>
            <TextInput
              style={styles.numericInput}
              keyboardType="numeric"
              value={targetQuantityInput}
              onChangeText={setTargetQuantityInput}
              placeholder="Quantity"
              placeholderTextColor={COLORS.textDim}
            />
          </View>

          <View style={{ flex: 1.5 }}>
            <Text style={styles.inputLabel}>SEED LOSS BUFFER</Text>
            <View style={styles.bufferPillsRow}>
              {[0, 5, 10].map((buf) => (
                <Pressable
                  key={buf}
                  style={[
                    styles.bufferPill,
                    seedLossBuffer === buf && styles.bufferPillActive,
                  ]}
                  onPress={() => setSeedLossBuffer(buf)}
                >
                  <Text
                    style={[
                      styles.bufferPillText,
                      seedLossBuffer === buf && styles.bufferPillTextActive,
                    ]}
                  >
                    +{buf}%
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* SPLICING TREE VISUALIZER (ASCII / BORDER-LINE STEP BREAKDOWN) */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>[ SPLICING RECIPE TREE ]</Text>
        <View style={styles.treeContainer}>
          <View style={styles.treeRootNode}>
            <Text style={styles.treeRootText}>[TARGET] {selectedPreset.tree.target}</Text>
            <Text style={styles.treeRarityBadge}>R{selectedPreset.tree.rarity}</Text>
          </View>

          {/* Direct Parents */}
          <View style={styles.treeBranchBox}>
            <View style={styles.treeNodeRow}>
              <Text style={styles.treeConnectorText}>├── [PARENT A]</Text>
              <Text style={styles.treeNodeText}>{selectedPreset.tree.parentA}</Text>
              <Text style={styles.treeNodeRarity}>(R{selectedPreset.tree.rarityA})</Text>
            </View>

            {selectedPreset.tree.subTreeA && (
              <View style={styles.subTreeBox}>
                <Text style={styles.treeSubConnectorText}>
                  │    └── {selectedPreset.tree.subTreeA.parentA} (R{selectedPreset.tree.subTreeA.rarityA}) + {selectedPreset.tree.subTreeA.parentB} (R{selectedPreset.tree.subTreeA.rarityB})
                </Text>
                {selectedPreset.tree.subTreeA.subTreeA && (
                  <Text style={styles.treeSubSubConnectorText}>
                    │         └── {selectedPreset.tree.subTreeA.subTreeA.parentA} + {selectedPreset.tree.subTreeA.subTreeA.parentB}
                  </Text>
                )}
              </View>
            )}

            <View style={[styles.treeNodeRow, { marginTop: 8 }]}>
              <Text style={styles.treeConnectorText}>└── [PARENT B]</Text>
              <Text style={styles.treeNodeText}>{selectedPreset.tree.parentB}</Text>
              <Text style={styles.treeNodeRarity}>(R{selectedPreset.tree.rarityB})</Text>
            </View>

            {selectedPreset.tree.subTreeB && (
              <View style={styles.subTreeBox}>
                <Text style={styles.treeSubConnectorText}>
                  └── {selectedPreset.tree.subTreeB.parentA} (R{selectedPreset.tree.subTreeB.rarityA}) + {selectedPreset.tree.subTreeB.parentB} (R{selectedPreset.tree.subTreeB.rarityB})
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Base Seeds To Buy Grid */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>[ BASE SEEDS PURCHASE LIST ]</Text>
        <View style={styles.baseSeedsGrid}>
          {calculatedBaseSeeds.map((seed, idx) => (
            <View key={idx} style={styles.baseSeedItem}>
              <Text style={styles.baseSeedName}>{seed.name}</Text>
              <Text style={styles.baseSeedQty}>{seed.quantity.toLocaleString()} seeds</Text>
              <Text style={styles.baseSeedCost}>≈ {seed.costWl} WL</Text>
            </View>
          ))}
        </View>

        {/* Financial ROI Overview Bento */}
        <View style={styles.roiBanner}>
          <View style={styles.roiCol}>
            <Text style={styles.roiLabel}>SEED CAPITAL</Text>
            <Text style={styles.roiValueMono}>{totalSeedCost} WL</Text>
          </View>
          <View style={styles.roiCol}>
            <Text style={styles.roiLabel}>EST. REVENUE</Text>
            <Text style={styles.roiValueMono}>{estimatedRevenue} WL</Text>
          </View>
          <View style={[styles.roiCol, { alignItems: 'flex-end' }]}>
            <Text style={styles.roiLabel}>NET PROFIT & ROI</Text>
            <Text style={styles.roiHighlightMono}>+{netProfitWl} WL ({roiPercent}%)</Text>
            <Text style={styles.roiDlSub}>≈ {netProfitDl} DL</Text>
          </View>
        </View>
      </View>

      {/* SECTION 2: 3-SLOT CHEMICAL, CRYSTAL & SEWING CRAFTER BOOK */}
      <View style={SHARED_STYLES.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.headerTitleGroup}>
            <FlaskConical size={16} color={COLORS.text} />
            <Text style={SHARED_STYLES.monoHeading}>3-SLOT CRAFTER BOOK</Text>
          </View>
          <View style={SHARED_STYLES.badgeTier1}>
            <Text style={SHARED_STYLES.badgeTier1Text}>PROFIT SPREADS</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBarRow}>
          <Search size={14} color={COLORS.textDim} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes, slots, dyes..."
            placeholderTextColor={COLORS.textDim}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Category Filter Pills */}
        <View style={styles.categoryPillsRow}>
          {['ALL', 'CHEMICAL', 'CRYSTAL', 'SEWING'].map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.categoryFilterBtn,
                recipeCategory === cat && styles.categoryFilterBtnActive,
              ]}
              onPress={() => setRecipeCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryFilterText,
                  recipeCategory === cat && styles.categoryFilterTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Recipe Cards List */}
        <View style={styles.recipesList}>
          {filteredRecipes.map((recipe) => (
            <View key={recipe.id} style={styles.recipeCard}>
              <View style={styles.recipeCardHeader}>
                <View>
                  <View style={styles.recipeTitleRow}>
                    <Text style={styles.recipeName}>{recipe.name}</Text>
                    <View style={styles.recipeCategoryBadge}>
                      <Text style={styles.recipeCategoryBadgeText}>{recipe.category}</Text>
                    </View>
                  </View>
                  <Text style={styles.recipeOutputText}>Output: {recipe.craftOutput}</Text>
                </View>
                <View style={SHARED_STYLES.badgeTier1}>
                  <Text style={SHARED_STYLES.badgeTier1Text}>+{recipe.profitWl} WL SPREAD</Text>
                </View>
              </View>

              {/* 3-Slot Visual Badges Container */}
              <View style={styles.slotsRow}>
                <View style={styles.slotBadge}>
                  <Text style={styles.slotLabel}>SLOT 1</Text>
                  <Text style={styles.slotContent}>{recipe.slot1}</Text>
                </View>
                <View style={styles.slotPlus}>
                  <Text style={styles.slotPlusText}>+</Text>
                </View>
                <View style={styles.slotBadge}>
                  <Text style={styles.slotLabel}>SLOT 2</Text>
                  <Text style={styles.slotContent}>{recipe.slot2}</Text>
                </View>
                <View style={styles.slotPlus}>
                  <Text style={styles.slotPlusText}>+</Text>
                </View>
                <View style={styles.slotBadge}>
                  <Text style={styles.slotLabel}>SLOT 3</Text>
                  <Text style={styles.slotContent}>{recipe.slot3}</Text>
                </View>
              </View>

              {/* Pricing Spread Footer */}
              <View style={styles.recipeFooterRow}>
                <Text style={styles.recipeCostSub}>
                  Craft: {recipe.costWl} WL  ·  Sell: {recipe.sellWl} WL
                </Text>
                <Text style={styles.recipeNotesText}>// {recipe.notes}</Text>
              </View>
            </View>
          ))}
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
  horizontalPills: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  presetPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  presetPillActive: {
    backgroundColor: COLORS.invertedBg,
    borderColor: COLORS.invertedBg,
  },
  presetPillInactive: {
    backgroundColor: COLORS.cardInner,
    borderColor: COLORS.border,
  },
  presetPillTitle: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  presetPillTitleActive: {
    color: COLORS.invertedText,
  },
  presetPillSub: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  presetPillSubActive: {
    color: COLORS.invertedText,
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  inputLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  numericInput: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  bufferPillsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  bufferPill: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bufferPillActive: {
    backgroundColor: COLORS.invertedBg,
    borderColor: COLORS.invertedBg,
  },
  bufferPillText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  bufferPillTextActive: {
    color: COLORS.invertedText,
    fontWeight: '800',
  },
  treeContainer: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
  },
  treeRootNode: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceElevated,
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  treeRootText: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  treeRarityBadge: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.invertedText,
    backgroundColor: COLORS.invertedBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  treeBranchBox: {
    marginTop: 10,
    paddingLeft: 6,
  },
  treeNodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  treeConnectorText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.textDim,
  },
  treeNodeText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  treeNodeRarity: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  subTreeBox: {
    paddingLeft: 14,
    marginTop: 3,
  },
  treeSubConnectorText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
    lineHeight: 16,
  },
  treeSubSubConnectorText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    lineHeight: 14,
  },
  baseSeedsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  baseSeedItem: {
    flexBasis: '48%',
    flexGrow: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 10,
  },
  baseSeedName: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  baseSeedQty: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    marginVertical: 2,
  },
  baseSeedCost: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    color: COLORS.textMuted,
  },
  roiBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 8,
    padding: 12,
    marginTop: 14,
  },
  roiCol: {
    flex: 1,
  },
  roiLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  roiValueMono: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  roiHighlightMono: {
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.text,
  },
  roiDlSub: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.text,
    padding: 0,
  },
  categoryPillsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
    marginBottom: 8,
  },
  categoryFilterBtn: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  categoryFilterBtnActive: {
    backgroundColor: COLORS.invertedBg,
    borderColor: COLORS.invertedBg,
  },
  categoryFilterText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  categoryFilterTextActive: {
    color: COLORS.invertedText,
    fontWeight: '800',
  },
  recipesList: {
    gap: 10,
    marginTop: 4,
  },
  recipeCard: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
  },
  recipeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  recipeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recipeName: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  recipeCategoryBadge: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  recipeCategoryBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  recipeOutputText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  slotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 6,
    padding: 8,
  },
  slotBadge: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 6,
    alignItems: 'center',
  },
  slotLabel: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '700',
    color: COLORS.textDim,
    marginBottom: 2,
  },
  slotContent: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  slotPlus: {
    paddingHorizontal: 2,
  },
  slotPlusText: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textDim,
  },
  recipeFooterRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceElevated,
  },
  recipeCostSub: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
  },
  recipeNotesText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
    marginTop: 2,
  },
});
