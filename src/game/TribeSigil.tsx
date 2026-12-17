import { TRIBE_SIGIL } from "./tribe-sigils";
import type { TribeId } from "./tribe-registry";

/** Carved stone crest with the people's aura; `stage` 0–3 is how well the player knows them. */
export function TribeSigil({ tribe, stage = 3, className = "" }: { tribe: TribeId; stage?: 0 | 1 | 2 | 3; className?: string }) {
  return (
    <span className={`tribe-sigil ${className}`} data-tribe={tribe} data-stage={stage} aria-hidden="true">
      <img src={TRIBE_SIGIL[tribe]} alt="" draggable={false} />
    </span>
  );
}
