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
  Search,
  GitBranch,
  FlaskConical,
  Sparkles,
  CheckCircle2,
  Circle,
  RotateCcw,
  CheckCheck,
  ListOrdered,
  Zap,
  Info,
  X,
} from 'lucide-react-native';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../../src/constants/theme';
import { MASS_CRAFT_PRESETS, THREE_SLOT_RECIPES } from '../../src/constants/gtData';
import { MassCraftPlan, SplicingNode } from '../../src/types';

export interface VisualTreeNode {
  id: string;
  name: string;
  rarity: number;
  type: 'target' | 'splice' | 'leaf';
  seedsNeeded: number;
  formula?: string;
  children?: [VisualTreeNode, VisualTreeNode];
}

function buildVisualTree(
  node: SplicingNode,
  targetQuantity: number,
  bufferMult: number,
  isRoot: boolean = true,
  path: string = 'root',
  averageYield: number = 1
): VisualTreeNode {
  const requiredCount =
    averageYield > 1 ? Math.ceil(targetQuantity / averageYield) : targetQuantity;
  const seedsNeeded = Math.ceil(requiredCount * bufferMult);
  const formula = `${node.parentA} (R${node.rarityA}) + ${node.parentB} (R${node.rarityB})`;

  let childA: VisualTreeNode;
  if (node.subTreeA) {
    childA = buildVisualTree(
      node.subTreeA,
      targetQuantity,
      bufferMult,
      false,
      `${path}-A`,
      averageYield
    );
  } else {
    childA = {
      id: `${path}-A-leaf`,
      name: node.parentA,
      rarity: node.rarityA,
      type: 'leaf',
      seedsNeeded,
      formula: undefined,
    };
  }

  let childB: VisualTreeNode;
  if (node.subTreeB) {
    childB = buildVisualTree(
      node.subTreeB,
      targetQuantity,
      bufferMult,
      false,
      `${path}-B`,
      averageYield
    );
  } else {
    childB = {
      id: `${path}-B-leaf`,
      name: node.parentB,
      rarity: node.rarityB,
      type: 'leaf',
      seedsNeeded,
      formula: undefined,
    };
  }

  return {
    id: path,
    name: node.target,
    rarity: node.rarity,
    type: isRoot ? 'target' : 'splice',
    formula,
    seedsNeeded,
    children: [childA, childB],
  };
}

interface InvertedTreeNodeProps {
  node: VisualTreeNode;
  selectedNode: VisualTreeNode | null;
  onSelectNode: (node: VisualTreeNode) => void;
}

const InvertedTreeNode: React.FC<InvertedTreeNodeProps> = React.memo(
  ({ node, selectedNode, onSelectNode }) => {
    const isSelected = selectedNode?.id === node.id;
    const isTarget = node.type === 'target';
    const isSplice = node.type === 'splice';
    const isLeaf = node.type === 'leaf';

    return (
      <View style={styles.treeNodeBranchContainer}>
        {/* Node Card */}
        <Pressable
          style={[
            styles.treeNodeCard,
            isTarget && styles.treeNodeCardTarget,
            isSplice && styles.treeNodeCardSplice,
            isLeaf && styles.treeNodeCardLeaf,
            isSelected && styles.treeNodeCardSelected,
          ]}
          onPress={() => onSelectNode(node)}
        >
          {/* Card Top Tag */}
          <View style={styles.treeNodeTagRow}>
            <View
              style={[
                styles.treeNodeMiniBadge,
                isTarget
                  ? styles.treeNodeMiniBadgeTarget
                  : isSplice
                  ? styles.treeNodeMiniBadgeSplice
                  : styles.treeNodeMiniBadgeLeaf,
              ]}
            >
              {isTarget ? (
                <Sparkles size={9} color={COLORS.goldActive} />
              ) : isSplice ? (
                <GitBranch size={9} color={COLORS.cyan} />
              ) : (
                <Circle size={7} color={COLORS.greenSurplus} />
              )}
              <Text
                style={[
                  styles.treeNodeMiniBadgeText,
                  isTarget
                    ? { color: COLORS.goldActive }
                    : isSplice
                    ? { color: COLORS.cyan }
                    : { color: COLORS.greenSurplus },
                ]}
              >
                {isTarget ? 'TARGET' : isSplice ? 'SPLICE' : 'BASE LEAF'}
              </Text>
            </View>

            <View style={styles.treeNodeRarityBadge}>
              <Text style={styles.treeNodeRarityText}>R{node.rarity}</Text>
            </View>
          </View>

          {/* Node Name */}
          <Text
            style={[
              styles.treeNodeName,
              isTarget && styles.treeNodeNameTarget,
              isSelected && { color: COLORS.goldActive },
            ]}
            numberOfLines={2}
          >
            {node.name}
          </Text>

          {/* Seeds Needed Footer */}
          <View style={styles.treeNodeFooterRow}>
            <Text style={styles.treeNodeSeedsLabel}>NEEDED:</Text>
            <Text
              style={[
                styles.treeNodeSeedsValue,
                isTarget && { color: COLORS.goldActive },
              ]}
            >
              {node.seedsNeeded.toLocaleString()}
            </Text>
          </View>
        </Pressable>

        {/* Downward Branch Connectors & Children */}
        {node.children && (
          <View style={styles.treeSubTreeWrapper}>
            {/* Vertical stem dropping from parent */}
            <View style={styles.treeStemDown} />

            {/* Children container with connecting crossbar */}
            <View style={styles.treeChildrenRow}>
              {/* Left Branch (Child A) */}
              <View style={styles.treeChildCol}>
                <View style={styles.crossbarCell}>
                  <View style={styles.crossbarRightHalf} />
                </View>
                <View style={styles.treeDropStem} />
                <InvertedTreeNode
                  node={node.children[0]}
                  selectedNode={selectedNode}
                  onSelectNode={onSelectNode}
                />
              </View>

              {/* Right Branch (Child B) */}
              <View style={styles.treeChildCol}>
                <View style={styles.crossbarCell}>
                  <View style={styles.crossbarLeftHalf} />
                </View>
                <View style={styles.treeDropStem} />
                <InvertedTreeNode
                  node={node.children[1]}
                  selectedNode={selectedNode}
                  onSelectNode={onSelectNode}
                />
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }
);
InvertedTreeNode.displayName = 'InvertedTreeNode';

export default function CraftScreen() {
  // Mass Production Planner State
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('science_station');
  const [targetQuantityInput, setTargetQuantityInput] = useState<string>('2600');
  const [seedLossBuffer, setSeedLossBuffer] = useState<number>(5); // 0%, 5%, 10%
  const [viewMode, setViewMode] = useState<'roadmap' | 'tree'>('roadmap');
  const [selectedTreeNode, setSelectedTreeNode] = useState<VisualTreeNode | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  // 3-Slot Recipe Book State
  const [recipeCategory, setRecipeCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter presets by selected item category
  const filteredPresets = useMemo(() => {
    if (selectedCategory === 'ALL') return MASS_CRAFT_PRESETS;
    return MASS_CRAFT_PRESETS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const selectedPreset: MassCraftPlan = useMemo(() => {
    const found = MASS_CRAFT_PRESETS.find(
      (p) =>
        p.id === selectedPresetId ||
        (selectedPresetId === 'scistation_mass' && p.id === 'science_station') ||
        (selectedPresetId === 'science_station' && p.id === 'scistation_mass')
    );
    if (found) return found;
    return filteredPresets[0] || MASS_CRAFT_PRESETS[0];
  }, [selectedPresetId, filteredPresets]);

  const targetQty = parseInt(targetQuantityInput, 10) || 2600;
  const bufferMultiplier = 1 + seedLossBuffer / 100;

  // Multi-Drop tree count requirement
  const isMultiDrop = selectedPreset.averageYield > 1;
  const treesRequired = isMultiDrop
    ? Math.ceil(targetQty / selectedPreset.averageYield)
    : targetQty;

  // Recalculate base seed costs with target quantity and seed loss buffer
  const calculatedBaseSeeds = useMemo(() => {
    const scale = targetQty / 2600;
    return selectedPreset.baseSeedsList.map((seed) => {
      const bufferedQty = Math.ceil(seed.quantity * scale * bufferMultiplier);
      const scaledCost = Math.ceil(seed.costWl * scale * bufferMultiplier);
      const req = selectedPreset.baseSeedsRequired?.find((r) => r.name === seed.name);
      return {
        name: seed.name,
        quantity: bufferedQty,
        costWl: scaledCost,
        avgWlRatio: req?.avgWlRatio,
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

  // Step Completion Progress
  const totalSteps = selectedPreset.steps.length;
  const completedStepsCount = completedSteps.filter((id) =>
    selectedPreset.steps.some((s) => s.stepNumber === id)
  ).length;
  const progressPercent =
    totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0;

  const toggleStep = (stepNumber: number) => {
    setCompletedSteps((prev) =>
      prev.includes(stepNumber)
        ? prev.filter((id) => id !== stepNumber)
        : [...prev, stepNumber]
    );
  };

  const markAllStepsDone = () => {
    setCompletedSteps(selectedPreset.steps.map((s) => s.stepNumber));
  };

  const resetSteps = () => {
    setCompletedSteps([]);
  };

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    setCompletedSteps([]);
    setSelectedTreeNode(null);
  };

  const visualTree = useMemo(() => {
    return buildVisualTree(
      selectedPreset.tree,
      targetQty,
      bufferMultiplier,
      true,
      'root',
      selectedPreset.averageYield
    );
  }, [selectedPreset.tree, targetQty, bufferMultiplier, selectedPreset.averageYield]);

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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* SECTION 1: REVERSE MASS PRODUCTION & SPLICING ROADMAP */}
      <View style={SHARED_STYLES.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.headerTitleGroup}>
            <GitBranch size={16} color={COLORS.text} />
            <Text style={SHARED_STYLES.monoHeading}>REVERSE SPLICING PLANNER</Text>
          </View>
          <View style={SHARED_STYLES.badgeTier1}>
            <Text style={SHARED_STYLES.badgeTier1Text}>MASS TREE & ROADMAP</Text>
          </View>
        </View>

        {/* Category Filter for Presets */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 10 }]}>
          [ FILTER BY CATEGORY ]
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {['ALL', 'PROVIDER', 'FOOD', 'FURNITURE', 'CONSUMABLE'].map((cat) => {
            const count =
              cat === 'ALL'
                ? MASS_CRAFT_PRESETS.length
                : MASS_CRAFT_PRESETS.filter((p) => p.category === cat).length;
            const isCatActive = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.categoryPillBtn,
                  isCatActive ? styles.categoryPillBtnActive : styles.categoryPillBtnInactive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillBtnText,
                    isCatActive && styles.categoryPillBtnTextActive,
                  ]}
                >
                  {cat} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Target Item Selector Pills */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 12 }]}>
          [ SELECT TARGET RECIPE ({filteredPresets.length} AVAILABLE) ]
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalPills}
        >
          {filteredPresets.map((preset) => {
            const isSelected = preset.id === selectedPreset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => handleSelectPreset(preset.id)}
                style={[
                  styles.presetPill,
                  isSelected ? styles.presetPillActive : styles.presetPillInactive,
                ]}
              >
                <View style={styles.presetPillHeader}>
                  <Text
                    style={[
                      styles.presetPillTitle,
                      isSelected && styles.presetPillTitleActive,
                    ]}
                  >
                    {preset.name}
                  </Text>
                  {preset.averageYield > 1 && (
                    <View style={styles.multiDropTinyBadge}>
                      <Zap size={9} color={isSelected ? COLORS.pillActiveText : COLORS.goldActive} />
                      <Text
                        style={[
                          styles.multiDropTinyText,
                          isSelected && { color: COLORS.pillActiveText },
                        ]}
                      >
                        {preset.averageYield}x
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[
                    styles.presetPillSub,
                    isSelected && styles.presetPillSubActive,
                  ]}
                >
                  {preset.category} · R{preset.rarity} · {preset.steps.length} Steps
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Multi-Drop Special Notice if applicable */}
        {isMultiDrop && (
          <View style={styles.multiDropAlertBox}>
            <Zap size={16} color={COLORS.goldActive} />
            <View style={{ flex: 1 }}>
              <Text style={styles.multiDropAlertTitle}>
                MULTI-DROP YIELD ACTIVE ({selectedPreset.averageYield}x AVG PER TREE)
              </Text>
              <Text style={styles.multiDropAlertSub}>
                Harvesting Paint Bucket trees yields 2 to 4 paints (avg {selectedPreset.averageYield}). To produce{' '}
                <Text style={{ fontWeight: '800', color: COLORS.text }}>
                  {targetQty.toLocaleString()} paints
                </Text>
                , you only need{' '}
                <Text style={{ fontWeight: '800', color: COLORS.text }}>
                  {treesRequired.toLocaleString()} splices & trees
                </Text>
                !
              </Text>
            </View>
          </View>
        )}

        {/* Inputs: Target Quantity & Seed Loss Buffer */}
        <View style={styles.inputsRow}>
          <View style={{ flex: 1.2 }}>
            <Text style={styles.inputLabel}>
              {isMultiDrop ? 'TARGET ITEMS' : 'TARGET BLOCKS'}
            </Text>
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

        {/* View Mode Switcher: Dynamic Header & Step Counter */}
        <View style={styles.viewModeRow}>
          <Pressable
            style={[
              styles.viewModeBtn,
              viewMode === 'roadmap' && styles.viewModeBtnActive,
            ]}
            onPress={() => setViewMode('roadmap')}
          >
            <ListOrdered
              size={14}
              color={viewMode === 'roadmap' ? COLORS.goldActive : COLORS.textMuted}
            />
            <Text
              style={[
                styles.viewModeBtnText,
                viewMode === 'roadmap' && styles.viewModeBtnTextActive,
              ]}
            >
              STEP-BY-STEP ROADMAP ({selectedPreset.steps.length})
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.viewModeBtn,
              viewMode === 'tree' && styles.viewModeBtnActive,
            ]}
            onPress={() => setViewMode('tree')}
          >
            <GitBranch
              size={14}
              color={viewMode === 'tree' ? COLORS.goldActive : COLORS.textMuted}
            />
            <Text
              style={[
                styles.viewModeBtnText,
                viewMode === 'tree' && styles.viewModeBtnTextActive,
              ]}
            >
              TREE HIERARCHY
            </Text>
          </Pressable>
        </View>

        {/* VIEW 1: STEP-BY-STEP LINEAR SPLICING ROADMAP */}
        {viewMode === 'roadmap' && (
          <View style={styles.roadmapContainer}>
            {/* Roadmap Progress Bar & Quick Actions */}
            <View style={styles.roadmapProgressHeader}>
              <View style={{ flex: 1 }}>
                <View style={styles.progressTextRow}>
                  <Text style={styles.progressLabel}>
                    SPLICING PROGRESS: {completedStepsCount}/{totalSteps} DONE
                  </Text>
                  <Text style={styles.progressPercentText}>{progressPercent}%</Text>
                </View>
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { width: `${progressPercent}%` },
                    ]}
                  />
                </View>
              </View>

              <View style={styles.quickActionsGroup}>
                <Pressable
                  onPress={markAllStepsDone}
                  style={styles.quickActionBtn}
                  hitSlop={6}
                >
                  <CheckCheck size={11} color={COLORS.text} />
                  <Text style={styles.quickActionBtnText}>[ ✓ ALL ]</Text>
                </Pressable>
                <Pressable
                  onPress={resetSteps}
                  style={styles.quickActionBtn}
                  hitSlop={6}
                >
                  <RotateCcw size={11} color={COLORS.textDim} />
                  <Text style={styles.quickActionBtnText}>[ ↺ RESET ]</Text>
                </Pressable>
              </View>
            </View>

            {/* List of Sequential Step Cards */}
            <View style={styles.stepsList}>
              {selectedPreset.steps.map((step, idx) => {
                const isDone = completedSteps.includes(step.stepNumber);
                const isLast = idx === selectedPreset.steps.length - 1;
                const branchLabel = step.branch || (isLast ? 'FINAL SYNTHESIS' : 'BRANCH A');
                const seedsNeeded = Math.ceil(
                  targetQty * (step.ratioPerTarget ?? 1.0) * bufferMultiplier
                );

                return (
                  <View key={step.stepNumber} style={styles.stepItemWrapper}>
                    <Pressable
                      style={[
                        styles.stepCard,
                        isDone && styles.stepCardDone,
                        isLast && !isDone && styles.stepCardFinal,
                      ]}
                      onPress={() => toggleStep(step.stepNumber)}
                    >
                      {/* Step Header: Step Tag, Branch Tag, Rarity & [ COMPLETE ] Button */}
                      <View style={styles.stepHeaderRow}>
                        <View style={styles.stepHeaderLeftGroup}>
                          {/* Step Tag */}
                          <View
                            style={[
                              styles.stepTagBadge,
                              isDone && styles.stepTagBadgeDone,
                              isLast && !isDone && styles.stepTagBadgeFinal,
                            ]}
                          >
                            <Text
                              style={[
                                styles.stepTagBadgeText,
                                isDone && styles.stepTagBadgeTextDone,
                                isLast && !isDone && styles.stepTagBadgeTextFinal,
                              ]}
                            >
                              STEP {step.stepNumber < 10 ? `0${step.stepNumber}` : step.stepNumber}
                            </Text>
                          </View>

                          {/* Branch Tag */}
                          <View
                            style={[
                              styles.branchTagBadge,
                              branchLabel.includes('FINAL')
                                ? styles.branchTagFinal
                                : branchLabel.includes('BRANCH B')
                                ? styles.branchTagB
                                : styles.branchTagA,
                            ]}
                          >
                            {branchLabel.includes('FINAL') && (
                              <Sparkles size={9} color={COLORS.invertedText} style={{ marginRight: 3 }} />
                            )}
                            <Text
                              style={[
                                styles.branchTagText,
                                branchLabel.includes('FINAL') && styles.branchTagTextFinal,
                              ]}
                            >
                              {branchLabel}
                            </Text>
                          </View>

                          {/* Rarity Badge */}
                          <View style={styles.stepRarityBadge}>
                            <Text style={styles.stepRarityBadgeText}>R{step.rarity}</Text>
                          </View>
                        </View>

                        {/* Action: Toggleable [ COMPLETE ] button */}
                        <Pressable
                          style={[
                            styles.completeBtn,
                            isDone && styles.completeBtnDone,
                          ]}
                          onPress={() => toggleStep(step.stepNumber)}
                        >
                          {isDone ? (
                            <CheckCircle2 size={13} color={COLORS.invertedText} />
                          ) : (
                            <Circle size={13} color={COLORS.textDim} />
                          )}
                          <Text
                            style={[
                              styles.completeBtnText,
                              isDone && styles.completeBtnTextDone,
                            ]}
                          >
                            {isDone ? 'COMPLETED' : 'COMPLETE'}
                          </Text>
                        </Pressable>
                      </View>

                      {/* Formula: [ Seed A ] + [ Seed B ] ➔ [ Result Seed ] with monochrome pill styling */}
                      <View style={styles.formulaRow}>
                        <View style={[styles.monochromePill, isDone && styles.monochromePillDone]}>
                          <Text
                            style={[
                              styles.monochromePillText,
                              isDone && styles.strikeThroughText,
                            ]}
                          >
                            {step.seedA}
                          </Text>
                        </View>
                        <Text style={styles.formulaOperatorText}>+</Text>
                        <View style={[styles.monochromePill, isDone && styles.monochromePillDone]}>
                          <Text
                            style={[
                              styles.monochromePillText,
                              isDone && styles.strikeThroughText,
                            ]}
                          >
                            {step.seedB}
                          </Text>
                        </View>
                        <Text style={styles.formulaArrowText}>➔</Text>
                        <View
                          style={[
                            styles.monochromeResultPill,
                            isLast && !isDone && styles.monochromeResultPillFinal,
                            isDone && styles.monochromePillDone,
                          ]}
                        >
                          <Text
                            style={[
                              styles.monochromeResultPillText,
                              isLast && !isDone && styles.monochromeResultPillTextFinal,
                              isDone && styles.strikeThroughText,
                            ]}
                          >
                            {step.result}
                          </Text>
                        </View>
                      </View>

                      {/* Requirements: Display calculated seeds needed based on Target + Buffer */}
                      <View style={styles.stepDetailsRow}>
                        <View style={styles.requirementsBadge}>
                          <Text style={styles.requirementsLabel}>SEEDS NEEDED:</Text>
                          <Text
                            style={[
                              styles.requirementsValue,
                              isDone && styles.strikeThroughText,
                            ]}
                          >
                            {seedsNeeded.toLocaleString()} seeds each
                          </Text>
                          <Text style={styles.requirementsSub}>
                            (Target: {targetQty.toLocaleString()} +{seedLossBuffer}%)
                          </Text>
                        </View>

                        {step.note && (
                          <Text style={[styles.stepNoteText, isDone && { opacity: 0.5 }]}>
                            {'// '}
                            {step.note}
                          </Text>
                        )}
                      </View>
                    </Pressable>

                    {/* Connecting Vertical Stem */}
                    {!isLast && (
                      <View style={styles.stepConnectorBox}>
                        <View
                          style={[
                            styles.connectorLine,
                            isDone && styles.connectorLineDone,
                          ]}
                        />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* VIEW 2: TREE HIERARCHY */}
        {viewMode === 'tree' && (
          <View style={styles.treeSectionContainer}>
            {/* Tree HUD Control Bar */}
            <View style={styles.treeHudHeader}>
              <View style={styles.treeHudTitleGroup}>
                <GitBranch size={15} color={COLORS.goldActive} />
                <Text style={styles.treeHudTitle}>TOP-DOWN SPLICING HIERARCHY</Text>
              </View>
              <View style={styles.treeTierBadge}>
                <Text style={styles.treeTierBadgeText}>TIER {selectedPreset.tier} RECIPE</Text>
              </View>
            </View>

            {/* Legend Row */}
            <View style={styles.treeLegendRow}>
              <View style={styles.treeLegendItem}>
                <View style={[styles.treeLegendDot, { backgroundColor: COLORS.goldActive }]} />
                <Text style={styles.treeLegendText}>Target Synthesis</Text>
              </View>
              <View style={styles.treeLegendItem}>
                <View style={[styles.treeLegendDot, { backgroundColor: COLORS.cyan }]} />
                <Text style={styles.treeLegendText}>Intermediate Splice</Text>
              </View>
              <View style={styles.treeLegendItem}>
                <View style={[styles.treeLegendDot, { backgroundColor: COLORS.greenSurplus }]} />
                <Text style={styles.treeLegendText}>Base Raw Seed</Text>
              </View>
            </View>

            {/* Horizontal Pan Hint Banner */}
            <View style={styles.treeHintBanner}>
              <Info size={12} color={COLORS.cyan} />
              <Text style={styles.treeHintText}>
                PAN HORIZONTALLY TO NAVIGATE ALL SUB-TREES • TAP ANY NODE TO INSPECT
              </Text>
            </View>

            {/* Interactive Node Inspector (Shown when a node is selected) */}
            {selectedTreeNode && (
              <View style={styles.treeInspectorCard}>
                <View style={styles.treeInspectorHeader}>
                  <View style={styles.treeInspectorTitleRow}>
                    <View
                      style={[
                        styles.nodeTypeBadge,
                        selectedTreeNode.type === 'target'
                          ? styles.nodeTypeBadgeTarget
                          : selectedTreeNode.type === 'splice'
                          ? styles.nodeTypeBadgeSplice
                          : styles.nodeTypeBadgeLeaf,
                      ]}
                    >
                      <Text style={styles.nodeTypeBadgeText}>
                        {selectedTreeNode.type === 'target'
                          ? 'TARGET SYNTHESIS'
                          : selectedTreeNode.type === 'splice'
                          ? 'INTERMEDIATE SPLICE'
                          : 'BASE RAW SEED'}
                      </Text>
                    </View>
                    <Text style={styles.treeInspectorName}>{selectedTreeNode.name}</Text>
                  </View>

                  <Pressable
                    onPress={() => setSelectedTreeNode(null)}
                    style={styles.inspectorCloseBtn}
                    hitSlop={8}
                  >
                    <X size={13} color={COLORS.textDim} />
                  </Pressable>
                </View>

                <View style={styles.treeInspectorGrid}>
                  <View style={styles.inspectorGridCol}>
                    <Text style={styles.inspectorLabel}>RARITY</Text>
                    <Text style={styles.inspectorValue}>R{selectedTreeNode.rarity}</Text>
                  </View>

                  <View style={styles.inspectorGridCol}>
                    <Text style={styles.inspectorLabel}>REQUIRED SEEDS</Text>
                    <Text style={[styles.inspectorValue, { color: COLORS.goldActive }]}>
                      {selectedTreeNode.seedsNeeded.toLocaleString()}
                    </Text>
                  </View>

                  <View style={[styles.inspectorGridCol, { flex: 2 }]}>
                    <Text style={styles.inspectorLabel}>SPLICING FORMULA</Text>
                    <Text style={styles.inspectorFormulaText} numberOfLines={2}>
                      {selectedTreeNode.formula || 'Base Material / Non-craftable Raw Seed'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.inspectorHintText}>
                  {selectedTreeNode.type === 'target'
                    ? '★ Final product of this mass craft recipe. Harvest to reap profit.'
                    : selectedTreeNode.type === 'splice'
                    ? '✦ Intermediate hybrid. Splice the two parent seeds below to create this.'
                    : '☘ Raw ingredient leaf. Buy wholesale or farm from scratch.'}
                </Text>
              </View>
            )}

            {/* Scrollable Tree Canvas */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={true}
              contentContainerStyle={styles.treeScrollCanvas}
            >
              <View style={styles.treeRootWrapper}>
                <InvertedTreeNode
                  node={visualTree}
                  selectedNode={selectedTreeNode}
                  onSelectNode={setSelectedTreeNode}
                />
              </View>
            </ScrollView>
          </View>
        )}

        {/* Wholesale Base Seeds Purchase List (2-column bento grid) */}
        <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>
          [ WHOLESALE BASE SEEDS PURCHASE LIST ({calculatedBaseSeeds.length} INGREDIENTS) ]
        </Text>
        <View style={styles.baseSeedsGrid}>
          {calculatedBaseSeeds.map((seed, idx) => (
            <View key={idx} style={styles.baseSeedItem}>
              <Text style={styles.baseSeedName}>{seed.name}</Text>
              <Text style={styles.baseSeedQty}>{seed.quantity.toLocaleString()} seeds</Text>
              <Text style={styles.baseSeedCost}>
                ≈ {seed.costWl} WL{seed.avgWlRatio ? ` (@ ~${seed.avgWlRatio}/WL)` : ''}
              </Text>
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
            <Text style={styles.roiHighlightMono}>
              +{netProfitWl} WL ({roiPercent}%)
            </Text>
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
                  Craft: {recipe.costWl} WL · Sell: {recipe.sellWl} WL
                </Text>
                <Text style={styles.recipeNotesText}>
                  {'// '}
                  {recipe.notes}
                </Text>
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
  categoryScroll: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  categoryPillBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  categoryPillBtnActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  categoryPillBtnInactive: {
    backgroundColor: COLORS.cardInner,
    borderColor: COLORS.slotBorder,
  },
  categoryPillBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  categoryPillBtnTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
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
    borderWidth: 1.5,
  },
  presetPillActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  presetPillInactive: {
    backgroundColor: COLORS.pillInactiveBg,
    borderColor: COLORS.pillInactiveBorder,
  },
  presetPillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  presetPillTitle: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.pillInactiveText,
  },
  presetPillTitleActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
  },
  multiDropTinyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  multiDropTinyText: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.gold,
  },
  presetPillSub: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    marginTop: 2,
  },
  presetPillSubActive: {
    color: COLORS.pillActiveText,
    fontWeight: '700',
  },
  multiDropAlertBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.goldActive,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  multiDropAlertTitle: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.goldActive,
    letterSpacing: 0.5,
  },
  multiDropAlertSub: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    color: COLORS.textMuted,
    lineHeight: 14,
    marginTop: 2,
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  inputLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 4,
  },
  numericInput: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  bufferPillsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  bufferPill: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bufferPillActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  bufferPillText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  bufferPillTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
  },
  viewModeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginBottom: 6,
  },
  viewModeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderRadius: 8,
    paddingVertical: 8,
  },
  viewModeBtnActive: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
  },
  viewModeBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  viewModeBtnTextActive: {
    color: COLORS.goldActive,
    fontWeight: '800',
  },
  roadmapContainer: {
    marginTop: 8,
  },
  roadmapProgressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.5,
  },
  progressPercentText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.badgeSurplusText,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: COLORS.card,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.badgeSurplusText,
  },
  quickActionsGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  quickActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  quickActionBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.badgePrimaryText,
  },
  stepsList: {
    gap: 0,
  },
  stepItemWrapper: {
    alignItems: 'stretch',
  },
  stepCard: {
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
  stepCardDone: {
    backgroundColor: COLORS.bg,
    borderColor: COLORS.slotBorder,
    opacity: 0.8,
  },
  stepCardFinal: {
    borderColor: COLORS.goldActive,
  },
  stepHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepHeaderLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  stepTagBadge: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stepTagBadgeDone: {
    backgroundColor: COLORS.cardInner,
    borderColor: COLORS.slotBorder,
  },
  stepTagBadgeFinal: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  stepTagBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.badgePrimaryText,
  },
  stepTagBadgeTextDone: {
    color: COLORS.textMuted,
  },
  stepTagBadgeTextFinal: {
    color: COLORS.pillActiveText,
  },
  branchTagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  branchTagA: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderColor: COLORS.badgePrimaryBorder,
  },
  branchTagB: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
  },
  branchTagFinal: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  branchTagText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.4,
  },
  branchTagTextFinal: {
    color: COLORS.pillActiveText,
    fontWeight: '900',
  },
  stepRarityBadge: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stepRarityBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  completeBtnDone: {
    backgroundColor: COLORS.badgeSurplusBg,
    borderColor: COLORS.badgeSurplusBorder,
  },
  completeBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  completeBtnTextDone: {
    color: COLORS.badgeSurplusText,
  },
  formulaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: COLORS.card,
    borderRadius: 6,
    padding: 8,
    marginVertical: 4,
  },
  monochromePill: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 4,
  },
  monochromePillDone: {
    opacity: 0.6,
  },
  monochromePillText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
  },
  formulaOperatorText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textDim,
  },
  formulaArrowText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.gold,
  },
  monochromeResultPill: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  monochromeResultPillFinal: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  monochromeResultPillText: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.gold,
  },
  monochromeResultPillTextFinal: {
    color: COLORS.pillActiveText,
  },
  strikeThroughText: {
    textDecorationLine: 'line-through',
    color: COLORS.textDim,
  },
  stepDetailsRow: {
    marginTop: 6,
    gap: 4,
  },
  requirementsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  requirementsLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  requirementsValue: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.text,
  },
  requirementsSub: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
  },
  stepNoteText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    lineHeight: 14,
  },
  stepConnectorBox: {
    alignItems: 'center',
    height: 14,
    justifyContent: 'center',
  },
  connectorLine: {
    width: 2,
    height: '100%',
    backgroundColor: COLORS.border,
  },
  connectorLineDone: {
    backgroundColor: COLORS.badgeSurplusBorder,
  },
  treeSectionContainer: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  treeHudHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  treeHudTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  treeHudTitle: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.goldActive,
    letterSpacing: 0.5,
  },
  treeTierBadge: {
    backgroundColor: COLORS.cardActiveBg,
    borderWidth: 1,
    borderColor: COLORS.cardActiveBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  treeTierBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.goldActive,
  },
  treeLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: COLORS.card,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  treeLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  treeLegendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  treeLegendText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  treeHintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: 'rgba(0, 229, 255, 0.05)',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.18)',
    marginBottom: 10,
  },
  treeHintText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '700',
    color: COLORS.cyan,
    letterSpacing: 0.3,
  },
  treeInspectorCard: {
    backgroundColor: COLORS.cardActiveBg,
    borderWidth: 1.5,
    borderColor: COLORS.cardActiveBorder,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  treeInspectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  treeInspectorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  nodeTypeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  nodeTypeBadgeTarget: {
    backgroundColor: 'rgba(255, 200, 59, 0.15)',
    borderColor: COLORS.goldActive,
  },
  nodeTypeBadgeSplice: {
    backgroundColor: 'rgba(0, 229, 255, 0.15)',
    borderColor: COLORS.cyan,
  },
  nodeTypeBadgeLeaf: {
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    borderColor: COLORS.greenSurplus,
  },
  nodeTypeBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  treeInspectorName: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  inspectorCloseBtn: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
  },
  treeInspectorGrid: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.cardInner,
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    marginBottom: 6,
  },
  inspectorGridCol: {
    flex: 1,
  },
  inspectorLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textDim,
    marginBottom: 2,
  },
  inspectorValue: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.text,
  },
  inspectorFormulaText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 14,
  },
  inspectorHintText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  treeScrollCanvas: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  treeRootWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  treeNodeBranchContainer: {
    alignItems: 'center',
    marginHorizontal: 2,
  },
  treeNodeCard: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 8,
    width: 136,
    alignItems: 'center',
  },
  treeNodeCardTarget: {
    backgroundColor: COLORS.cardActiveBg,
    borderColor: COLORS.cardActiveBorder,
    borderTopColor: '#FFE082',
    borderLeftColor: '#FFE082',
    borderBottomColor: '#B28704',
    borderRightColor: '#B28704',
  },
  treeNodeCardSplice: {
    backgroundColor: COLORS.card,
    borderColor: '#1d5682',
    borderTopColor: '#2a76b0',
    borderLeftColor: '#2a76b0',
    borderBottomColor: '#05101a',
    borderRightColor: '#05101a',
  },
  treeNodeCardLeaf: {
    backgroundColor: COLORS.slotBg,
    borderColor: COLORS.slotBorder,
  },
  treeNodeCardSelected: {
    borderColor: COLORS.goldActive,
    borderWidth: 2,
  },
  treeNodeTagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 4,
  },
  treeNodeMiniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    borderWidth: 1,
  },
  treeNodeMiniBadgeTarget: {
    backgroundColor: 'rgba(255, 200, 59, 0.1)',
    borderColor: 'rgba(255, 200, 59, 0.4)',
  },
  treeNodeMiniBadgeSplice: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderColor: 'rgba(0, 229, 255, 0.4)',
  },
  treeNodeMiniBadgeLeaf: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderColor: 'rgba(46, 204, 113, 0.4)',
  },
  treeNodeMiniBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '800',
  },
  treeNodeRarityBadge: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  treeNodeRarityText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '800',
    color: COLORS.textMuted,
  },
  treeNodeName: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginVertical: 3,
    minHeight: 28,
  },
  treeNodeNameTarget: {
    color: COLORS.goldActive,
    fontSize: 11,
  },
  treeNodeFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 4,
    marginTop: 2,
  },
  treeNodeSeedsLabel: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '700',
    color: COLORS.textDim,
  },
  treeNodeSeedsValue: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  treeSubTreeWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  treeStemDown: {
    width: 2,
    height: 14,
    backgroundColor: '#1d5682',
  },
  treeChildrenRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  treeChildCol: {
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  crossbarCell: {
    width: '100%',
    height: 2,
    justifyContent: 'center',
  },
  crossbarRightHalf: {
    alignSelf: 'flex-end',
    width: '50%',
    height: 2,
    backgroundColor: '#1d5682',
  },
  crossbarLeftHalf: {
    alignSelf: 'flex-start',
    width: '50%',
    height: 2,
    backgroundColor: '#1d5682',
  },
  treeDropStem: {
    width: 2,
    height: 14,
    backgroundColor: '#1d5682',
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
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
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
    color: COLORS.gold,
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
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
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
    color: COLORS.gold,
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
    color: COLORS.badgeSurplusText,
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
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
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
    borderColor: COLORS.slotBorder,
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  categoryFilterBtnActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  categoryFilterText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  categoryFilterTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
  },
  recipesList: {
    gap: 10,
    marginTop: 4,
  },
  recipeCard: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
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
    color: COLORS.gold,
  },
  recipeCategoryBadge: {
    backgroundColor: COLORS.card,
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
    backgroundColor: COLORS.card,
    borderRadius: 6,
    padding: 8,
  },
  slotBadge: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    padding: 6,
    alignItems: 'center',
  },
  slotLabel: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '800',
    color: COLORS.gold,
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
    borderTopColor: COLORS.slotBorder,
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
