// Engine-free camp jobs: tribe members who stay in camp produce goods into the storage chest.
import type { ChestGoods, Storable } from './storage';
import type { StructureKind } from './building';

export type TaskKind = 'none' | 'wood' | 'stone' | 'forage' | 'trap' | 'tan' | 'heal';
export const TASK_KINDS: TaskKind[] = ['none', 'wood', 'stone', 'forage', 'trap', 'tan', 'heal'];
/** `needs`: workplace that must stand in camp; `costs`: chest goods consumed per cycle. */
export interface TaskDef { label: string; minutes: number; yields: Partial<Record<Storable, number>>; needs?: StructureKind; costs?: Partial<Record<Storable, number>> }
export const TASKS: Record<Exclude<TaskKind, 'none'>, TaskDef> = {
  wood: { label: 'Holz fällen', minutes: 60, yields: { wood: 1 } },
  stone: { label: 'Steine klopfen', minutes: 90, yields: { stone: 1, flint: 0.5 } },
  forage: { label: 'Sammeln', minutes: 60, yields: { berries: 1, fiber: 1 } },
  trap: { label: 'Fallensteller', minutes: 120, yields: { meat: 1 } },
  tan: { label: 'Gerber', minutes: 120, yields: { fiber: 2 }, needs: 'tannery' },
  heal: { label: 'Heiler', minutes: 120, yields: {}, needs: 'mortar', costs: { berries: 1, fiber: 1 } },
};
/** Each healer cycle keeps camp salves ready this long. */
export const SALVE_MINUTES = 240;
/** Extra health per second for the player and allies near the fire while salves are ready. */
export const CAMP_HEAL_PER_SEC = 0.6;
export const CAMP_HEAL_RANGE = 220;
/** Dusk: free camp members gather at the fire to eat and rest. */
export const isGatheringTime = (minutesOfDay: number) => minutesOfDay >= 18 * 60 && minutesOfDay < 21 * 60;
/** Missing workplace for a role, or null when the worker can start. */
export const missingWorkplace = (k: TaskKind, built: ReadonlySet<StructureKind>): StructureKind | null => {
  if (k === 'none') return null; const n = TASKS[k].needs; return n && !built.has(n) ? n : null;
};
export const campHealActive = (tasks: Readonly<Record<string, TaskState>>, clock: number) => Object.values(tasks).some(t => t.kind === 'heal' && (t.salveUntil ?? 0) > clock);
/** Per-kind chest limit for camp production; the player can still deposit more by hand. */
export const TASK_CHEST_CAP = 40;
export type TaskState = { kind: TaskKind; since: number; carry?: Partial<Record<Storable, number>>; salveUntil?: number };

export const taskLabel = (k: TaskKind) => (k === 'none' ? 'Keine' : TASKS[k].label);
export const nextTask = (k: TaskKind): TaskKind => TASK_KINDS[(TASK_KINDS.indexOf(k) + 1) % TASK_KINDS.length]!;

/** Advances one worker to `clock`. Workers who are away (following) make no progress. */
export function tickTask(task: TaskState, chest: ChestGoods, clock: number, working: boolean, built: ReadonlySet<StructureKind> = new Set(), factor = 1): { task: TaskState; chest: ChestGoods } {
  if (task.kind === 'none' || !working || missingWorkplace(task.kind, built)) return { task: { ...task, since: clock }, chest };
  const def = TASKS[task.kind];
  let cycles = Math.floor((clock - task.since) / def.minutes);
  if (cycles <= 0) return { task, chest };
  const next = { ...chest };
  let salveUntil = task.salveUntil;
  if (def.costs) {
    const costs = Object.entries(def.costs) as [Storable, number][];
    const affordable = Math.min(...costs.map(([k, n]) => Math.floor(next[k] / n)));
    const done = Math.min(cycles, affordable);
    for (const [k, n] of costs) next[k] -= n * done;
    if (done > 0 && task.kind === 'heal') salveUntil = task.since + done * def.minutes + SALVE_MINUTES;
    if (done < cycles) { const t: TaskState = { kind: task.kind, since: clock }; if (salveUntil !== undefined) t.salveUntil = salveUntil; return { task: t, chest: next }; }
    cycles = done;
  }
  const carry = { ...(task.carry ?? {}) };
  for (const [k, per] of Object.entries(def.yields) as [Storable, number][]) {
    const total = (carry[k] ?? 0) + per * cycles * factor;
    const whole = Math.floor(total);
    carry[k] = total - whole;
    next[k] = next[k] >= TASK_CHEST_CAP ? next[k] : Math.min(TASK_CHEST_CAP, next[k] + whole);
  }
  const t: TaskState = { kind: task.kind, since: task.since + cycles * def.minutes, carry };
  if (salveUntil !== undefined) t.salveUntil = salveUntil;
  return { task: t, chest: next };
}
