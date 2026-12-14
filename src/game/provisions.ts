// Engine-free freshness ledger for raw meat. Counts remain compatible with the original inventory.
import { MINUTES_PER_DAY } from './survival';

export const RAW_MEAT_SHELF_MINUTES = MINUTES_PER_DAY * 2;
export type FoodBatch = { amount: number; acquired: number };
export type FreshnessResult = { batches: FoodBatch[]; spoiled: number; meat: number };

/** Reconciles gathering/eating with per-batch age, then removes meat older than two full game days. */
export function syncRawMeat(batches: readonly FoodBatch[], carried: number, clock: number): FreshnessResult {
  const safeCarried = Math.max(0, Math.floor(carried));
  const fresh: FoodBatch[] = [];
  let spoiled = 0;
  for (const batch of batches) {
    const amount = Math.max(0, Math.floor(batch.amount));
    if (!amount) continue;
    if (clock - batch.acquired >= RAW_MEAT_SHELF_MINUTES) spoiled += amount;
    else fresh.push({ amount, acquired: batch.acquired });
  }
  let tracked = fresh.reduce((sum, b) => sum + b.amount, 0);
  if (safeCarried > tracked + spoiled) fresh.push({ amount: safeCarried - tracked - spoiled, acquired: clock });
  else {
    // Eating/trading removes the oldest fresh portions first; spoiled meat has already left the bag.
    let remove = Math.max(0, tracked - safeCarried);
    for (const batch of fresh) {
      const used = Math.min(batch.amount, remove);
      batch.amount -= used;
      remove -= used;
      if (!remove) break;
    }
    tracked = fresh.reduce((sum, b) => sum + b.amount, 0);
  }
  const kept = fresh.filter(b => b.amount > 0);
  return { batches: kept, spoiled, meat: kept.reduce((sum, b) => sum + b.amount, 0) };
}

export function initialMeatBatches(carried: number, clock: number, saved?: readonly FoodBatch[]): FoodBatch[] {
  return saved?.length ? saved.map(b => ({ ...b })) : carried > 0 ? [{ amount: Math.floor(carried), acquired: clock }] : [];
}
