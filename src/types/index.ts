export type BadgeTier = 'TIER1' | 'TIER2' | 'TIER3';

// ========================
// 1. FARMS MODULE TYPES
// ========================
export interface FarmableItem {
  id: string;
  name: string;
  rarity: number;
  growTimeSeconds: number;
  growTimeStr: string;
  displayLabel?: string;
  growTimeDisplay?: string;
  rootCycleSeconds?: number;
  dropNote?: string;
  gemDropMin: number;
  gemDropMax: number;
  gemsPerBlock?: number;
  seedDropRate: number; // Avg seeds dropped per tree (e.g. 1.05)
  blockDropPerTree: number; // Avg blocks per tree (e.g. 4.2)
  defaultSeedPriceWl: number; // e.g. 200/1 = 0.005 WL per seed, or 10 WL each
  defaultBlockPriceWl: number;
  isProvider?: boolean;
}

export interface ProviderItem {
  id: string;
  name: string;
  rarity: number;
  growTimeSeconds: number;
  growTimeStr: string;
  growTimeDisplay: string;
  dropNote: string;
  isProvider: true;
}

export interface RootCycleItem {
  id: string;
  name: string;
  rarity: number;
  growTimeSeconds: number;
  growTimeStr: string;
  growTimeDisplay: string;
  displayLabel?: string;
  dropNote?: string;
  isRootCycle: true;
  isProvider?: boolean;
}

export type AssignableTimerItem = FarmableItem | ProviderItem;

export interface FarmBuffs {
  harvesterOfSorrows: boolean; // +10% extra block drops; deducts fuel pack (~1 per 220 trees)
  atow: boolean; // Ancestral Totem of Wisdom (+2.5% bonus seed retention)
  buddysBlockHead: boolean; // +2% block retention
  farmerRoleLevel: number; // 0 to 5 (+0.5% to +3% gems)
}

export interface FarmCalculationResult {
  treesPlanted: number;
  cycles: number;
  expectedBlocks: number;
  expectedSeeds: number;
  netSeedSurplus: number;
  totalGems: number;
  fuelPacksUsed: number;
  fuelCostWl: number;
  gemWlValue: number;
  surplusSeedWlValue: number;
  netProfitWl: number;
  netProfitDl: number;
}

export interface WorldTimer {
  id: string;
  name: string;
  cropName: string;
  rarity: number;
  plantedAt: number; // Unix timestamp ms
  readyAt: number; // Unix timestamp ms
  isReady: boolean;
  alerts?: {
    readyNotificationId?: string;
    advanceNotificationId?: string;
  };
  // Backwards compatibility / optional fields for existing demo data & helpers:
  worldName?: string;
  farmableId?: string;
  farmableName?: string;
  notes?: string;
  isCustomCycle?: boolean;
}

// ========================
// 2. VAULT MODULE TYPES
// ========================
export interface LockDenomination {
  bgl: number; // 1 BGL = 100 DL = 10,000 WL
  dl: number;  // 1 DL = 100 WL
  wl: number;
  totalWls: number;
  bglDecimal: string;
}

export type BulkPricingMode = 'ITEMS_PER_WL' | 'WLS_PER_ITEM';

export interface VendItem {
  id: string;
  worldName: string;
  itemName: string;
  quantity: number;
  rate: number; // e.g. 200 items per 1 WL, or 15 WL each
  mode: BulkPricingMode;
  minThreshold: number;
  notes?: string;
}

export interface NetWorthOverview {
  liquidWl: number;
  inventoryWl: number;
  totalWl: number;
  locks: LockDenomination;
}

// ========================
// 3. CRAFT MODULE TYPES
// ========================
export interface SplicingNode {
  target: string;
  rarity: number;
  parentA: string;
  parentB: string;
  rarityA: number;
  rarityB: number;
  subTreeA?: SplicingNode;
  subTreeB?: SplicingNode;
}

export interface BaseSeedRequirement {
  name: string;
  countPerBatch?: number;
  ratio?: number;
  avgWlRatio?: number;
}

export interface SpliceStep {
  stepNumber: number;
  seedA: string;
  seedB: string;
  result: string;
  rarity: number;
  ratioPerTarget?: number; // multiplier needed relative to target quantity
  note?: string;
  branch?: string;
}

export type MassCraftCategory = 'FURNITURE' | 'PROVIDER' | 'FOOD' | 'CONSUMABLE';

export interface MassCraftItem {
  id: string;
  name: string;
  category: MassCraftCategory;
  averageYield: number; // 1 for normal blocks, 2.5 for multi-drop paints
  estBlockRevenueWl?: number;
  baseSeedsRequired: BaseSeedRequirement[];
  steps: SpliceStep[];
}

export interface MassCraftPlan extends MassCraftItem {
  rarity: number;
  tier: number;
  tree: SplicingNode;
  marketPriceWl: number; // Price of target item / seed
  baseSeedsList: { name: string; quantity: number; costWl: number }[];
  totalSeedCostWl: number;
  estimatedRevenueWl: number;
  netProfitWl: number;
  roiPercent: number;
}

export type ThreeSlotCategory = 'CHEMICAL' | 'CRYSTAL' | 'SEWING';

export interface ThreeSlotRecipe {
  id: string;
  name: string;
  category: ThreeSlotCategory;
  slot1: string;
  slot2: string;
  slot3: string;
  costWl: number;
  sellWl: number;
  profitWl: number;
  notes: string;
  craftOutput: string;
}

// ========================
// 4. SIM MODULE TYPES
// ========================
export interface StartopiaTool {
  id: string;
  name: string;
  code: string;
  category: 'NAVIGATION' | 'DEFENSE' | 'OFFENSE' | 'MEDICAL' | 'UTILITY';
  description: string;
}

export interface StartopiaMission {
  id: string;
  name: string;
  sector: string;
  hazards: string;
  toolSequence: string[]; // List of tool IDs in required execution order
  tips: string;
  rewardTier: string;
}

export interface SurgeryTool {
  id: string;
  name: string;
  iconName: string;
  purpose: string;
}

export interface PatientVitals {
  temp: number; // e.g. 98.6 normal, 104+ fever
  pulse: 'Extremely Slow' | 'Slow' | 'Normal' | 'Rapid' | 'Extremely Rapid' | 'Stopped';
  pulseNumeric: number; // 0 to 100
  incisions: number; // 0 to 6
  targetIncisions: number;
  organFixed: boolean;
  diagnosed: boolean;
  bleeding: number; // 0 to 5
  shatteredBones: number;
  brokenBones: number;
  patientStatus: 'Awake' | 'Coming to' | 'Unconscious';
  anestheticTurnsLeft: number;
  sanitation: 'Clean' | 'Unsanitary';
  isHardToSee: boolean;
  labKitDone: boolean;
  ultrasoundDone: boolean;
  hasHeartStopped: boolean;
  cardiacTurnsLeft: number;
  fixIt: boolean;
  antibioticsCount: number;
}

export interface SurgeryMalady {
  id: string;
  name: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Master' | 'Nightmare';
  targetIncisions: number;
  organFixed: boolean;
  diagnosed: boolean;
  defaultVitals: Partial<PatientVitals>;
  cureSteps: string[];
}

// ========================
// 5. EVENTS MODULE TYPES
// ========================
export type EventTier = 'S+' | 'S' | 'A' | 'B';
export type EventPlaystyle = 'ALL' | 'NO_CAPITAL' | 'MULTI_FARM' | 'INVESTOR';

export interface GtMonthEvent {
  id: string;
  monthNumber: number; // 1 to 12
  monthName: string;
  eventName: string;
  tier: EventTier;
  playstyle: EventPlaystyle;
  profitBracket: string; // e.g. "50 DL – 4 BGL"
  prepStrategy: string;
  executionMethod: string;
  highDemandItems: string[];
}

export interface RoleDayInfo {
  dayName: string;
  role: string;
  perks: string;
  recommendation: string;
}

// ========================
// 6. SETTINGS TYPES
// ========================
export interface AppSettings {
  notificationsEnabled: boolean;
  harvestReadyAlert: boolean;
  advanceWarningAlert: boolean;
  eventAlerts: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

