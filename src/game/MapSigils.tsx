import { useState } from "react";
import { MAP } from "./biomes";
import { KNOWLEDGE_LABEL, LORE, TRIBE_IDS, knowledgeOf, type LoreState, type TribeId } from "./lore";
import { TRIBE_SEAT } from "./territory";
import { TribeSigil } from "./TribeSigil";

/** World-map crests: one carved seal in each people's land, weathered until the player knows them. */
export function MapSigils({ lore, visible = () => true, onInspect }: { lore: LoreState; visible?: (x: number, y: number) => boolean; onInspect?: (text: string) => void }) {
  const [active, setActive] = useState<TribeId | null>(null);
  const stage = active ? knowledgeOf(lore, active) : 0;
  return (
    <>
      {TRIBE_IDS.map((id) => {
        const known = knowledgeOf(lore, id);
        const seat = TRIBE_SEAT[id];
        if (!visible(seat.x, seat.y)) return null;
        const inspect = () => { setActive(id); onInspect?.(known === 0 ? 'Unbekanntes Volk · Ihr Zeichen ist noch verwittert.' : `${LORE[id].name} · ${LORE[id].subtitle} · ${KNOWLEDGE_LABEL[known]}`); };
        return (
          <button
            key={id}
            type="button"
            className={`map-sigil ${active === id ? "is-active" : ""}`}
            style={{ left: `${((seat.x - MAP.x) / MAP.w) * 100}%`, top: `${((seat.y - MAP.y) / MAP.h) * 100}%` }}
            aria-label={known === 0 ? "Wappen eines unbekannten Volks" : `Wappen: ${LORE[id].name}`}
            aria-pressed={active === id}
            onClick={inspect}
            onMouseEnter={inspect}
            onMouseLeave={() => setActive(null)}
            onFocus={inspect}
            onBlur={() => setActive(null)}
          >
            <TribeSigil tribe={id} stage={known} />
          </button>
        );
      })}
      {active && !onInspect && (
        <p className="map-sigil-plaque" data-tribe={active} role="status">
          {stage === 0 ? (
            <>
              <strong>Unbekanntes Volk</strong>
              <span>Ihr Zeichen ist noch verwittert.</span>
            </>
          ) : (
            <>
              <strong>{LORE[active].name}</strong>
              <span>
                {LORE[active].subtitle} · {KNOWLEDGE_LABEL[stage]}
              </span>
            </>
          )}
        </p>
      )}
    </>
  );
}
