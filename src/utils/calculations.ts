import {
  LockDenomination,
  BulkPricingMode,
  FarmableItem,
  FarmBuffs,
  FarmCalculationResult,
  RoleDayInfo,
} from '../types';
import { ROLE_DAYS } from '../constants/gtData';

/**
 * Splits any total World Locks into BGL (10,000 WL), DL (100 WL), and WL.
 */
export function splitLocks(totalWls: number): LockDenomination {
  const safeWls = Math.max(0, Math.floor(isNaN(totalWls) ? 0 : totalWls));
  const bgl = Math.floor(safeWls / 10000);
  const dl = Math.floor((safeWls % 10000) / 100);
  const wl = safeWls % 100;
  const bglDecimal = (safeWls / 10000).toFixed(4);

  return {
    bgl,
    dl,
    wl,
    totalWls: safeWls,
    bglDecimal,
  };
}

/**
 * Combines BGL, DL, and WL stack counts into total WLs and BGL decimal representation.
 */
export function combineLocks(bgl: number, dl: number, wl: number): { totalWl: number; bglDecimal: string } {
  const safeBgl = Math.max(0, Math.floor(isNaN(bgl) ? 0 : bgl));
  const safeDl = Math.max(0, Math.floor(isNaN(dl) ? 0 : dl));
  const safeWl = Math.max(0, Math.floor(isNaN(wl) ? 0 : wl));

  const totalWl = safeBgl * 10000 + safeDl * 100 + safeWl;
  const bglDecimal = (totalWl / 10000).toFixed(4);

  return { totalWl, bglDecimal };
}

/**
 * Computes bulk trade cost in WLs and split denominations.
 */
export function calculateBulkPrice(
  quantity: number,
  rate: number,
  mode: BulkPricingMode
): { totalWls: number; locks: LockDenomination; unitCostWl: number } {
  const safeQty = Math.max(0, Math.floor(isNaN(quantity) ? 0 : quantity));
  const safeRate = Math.max(0.001, isNaN(rate) ? 1 : rate);

  let totalWls = 0;
  let unitCostWl = 0;

  if (mode === 'ITEMS_PER_WL') {
    totalWls = Math.ceil(safeQty / safeRate);
    unitCostWl = 1 / safeRate;
  } else {
    totalWls = Math.ceil(safeQty * safeRate);
    unitCostWl = safeRate;
  }

  const locks = splitLocks(totalWls);
  return { totalWls, locks, unitCostWl };
}

/**
 * Calculates farming yields, gem drops, buff multipliers, fuel pack costs, and net profit.
 */
export function calculateFarmProfit(
  farmable: FarmableItem,
  trees: number,
  cycles: number,
  buffs: FarmBuffs,
  gemRateWl: number = 2000
): FarmCalculationResult {
  const safeTrees = Math.max(1, Math.floor(isNaN(trees) ? 2640 : trees));
  const safeCycles = Math.max(1, Math.floor(isNaN(cycles) ? 1 : cycles));
  const safeGemRate = Math.max(100, isNaN(gemRateWl) ? 2000 : gemRateWl);

  // Block yield per tree with buffs
  let blockMultiplier = 1.0;
  if (buffs.harvesterOfSorrows) blockMultiplier += 0.10; // +10%
  if (buffs.buddysBlockHead) blockMultiplier += 0.02; // +2%

  const blocksPerCycle = Math.round(safeTrees * farmable.blockDropPerTree * blockMultiplier);

  // Seed yield per tree with ATOW
  let seedMultiplier = 1.0;
  if (buffs.atow) seedMultiplier += 0.025; // +2.5%
  const seedsPerCycle = Math.round(safeTrees * farmable.seedDropRate * seedMultiplier);
  const netSurplusPerCycle = seedsPerCycle - safeTrees;

  // Gem drops (harvest + smash)
  const avgGemsPerUnit = farmable.gemsPerBlock ?? (farmable.gemDropMin + farmable.gemDropMax) / 2;
  const harvestGemsPerCycle = safeTrees * avgGemsPerUnit;
  const smashGemsPerCycle = blocksPerCycle * avgGemsPerUnit * 0.35;
  const roleBonus = 1 + (buffs.farmerRoleLevel * 0.006); // 0% up to +3%

  const gemsPerCycle = Math.round((harvestGemsPerCycle + smashGemsPerCycle) * roleBonus);

  // Fuel pack calculation: ~1 Fuel Pack per 220 trees harvested
  const fuelPacksPerCycle = buffs.harvesterOfSorrows ? Math.ceil(safeTrees / 220) : 0;
  const fuelCostWlPerCycle = fuelPacksPerCycle * 0.35; // ~0.35 WL per pack (3 for 1 WL)

  // Accumulate across cycles
  const expectedBlocks = blocksPerCycle * safeCycles;
  const expectedSeeds = seedsPerCycle * safeCycles;
  const netSeedSurplus = netSurplusPerCycle * safeCycles;
  const totalGems = gemsPerCycle * safeCycles;
  const fuelPacksUsed = fuelPacksPerCycle * safeCycles;
  const fuelCostWl = Math.round(fuelCostWlPerCycle * safeCycles * 10) / 10;

  const gemWlValue = Math.round((totalGems / safeGemRate) * 10) / 10;
  const surplusSeedWlValue = Math.round(Math.max(0, netSeedSurplus) * farmable.defaultSeedPriceWl * 10) / 10;

  const netProfitWl = Math.round((gemWlValue + surplusSeedWlValue - fuelCostWl) * 10) / 10;
  const netProfitDl = Math.round((netProfitWl / 100) * 100) / 100;

  return {
    treesPlanted: safeTrees,
    cycles: safeCycles,
    expectedBlocks,
    expectedSeeds,
    netSeedSurplus,
    totalGems,
    fuelPacksUsed,
    fuelCostWl,
    gemWlValue,
    surplusSeedWlValue,
    netProfitWl,
    netProfitDl,
  };
}

/**
 * Format timestamp countdown into HH:MM:SS with progress fraction (0 to 1).
 */
export function formatCountdown(plantedAt: number, readyAt: number): {
  formatted: string;
  isReady: boolean;
  progress: number;
} {
  const now = Date.now();
  const totalDuration = Math.max(1000, readyAt - plantedAt);
  const remainingMs = readyAt - now;

  if (remainingMs <= 0) {
    return {
      formatted: '00:00:00',
      isReady: true,
      progress: 1.0,
    };
  }

  const elapsed = Math.max(0, now - plantedAt);
  const progress = Math.min(1.0, Math.max(0, elapsed / totalDuration));

  const totalSeconds = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let formatted = '';
  if (days > 0) {
    formatted = `${days}d ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  } else {
    formatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return {
    formatted,
    isReady: false,
    progress,
  };
}

/**
 * Strips Growtopia color syntax tags like `0, `1, `w, `b, `!
 */
export function cleanGrowtopiaSyntax(input: string): string {
  if (!input) return '';
  return input.replace(/`[0-9a-zA-Z!@#$%^&*()_+=-]/g, '');
}

/**
 * Calculates remaining days until the 28th of the current or next month (Night of the Comet).
 */
export function getDaysUntil28th(): number {
  const today = new Date();
  const currentDay = today.getDate();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  let targetDate: Date;
  if (currentDay < 28) {
    targetDate = new Date(currentYear, currentMonth, 28);
  } else if (currentDay === 28) {
    return 0; // Active today!
  } else {
    // Next month
    targetDate = new Date(currentYear, currentMonth + 1, 28);
  }

  const diffMs = targetDate.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Calculates today's active Role Day in the 6-day Growtopia cycle based on fixed epoch.
 */
export function getCurrentRoleDay(): { roleInfo: RoleDayInfo; dayIndex: number } {
  // Fixed epoch reference
  const epoch = new Date(2025, 0, 1).getTime();
  const now = Date.now();
  const diffDays = Math.floor((now - epoch) / (1000 * 60 * 60 * 24));
  const dayIndex = ((diffDays % 6) + 6) % 6;
  return {
    roleInfo: ROLE_DAYS[dayIndex],
    dayIndex,
  };
}
