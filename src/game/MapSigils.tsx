import { useState } from "react";
import { MAP } from "./biomes";
import { KNOWLEDGE_LABEL, LORE, TRIBE_IDS, knowledgeOf, type LoreState, type TribeId } from "./lore";
import { TRIBE_SEAT } from "./territory";
import { TribeSigil } from "./TribeSigil";

/** World-map crests: one carved seal in each people's land, weathered until the player knows them. */
export function MapSigils({ lore }: { lore: LoreState }) {
  const [active, setActive] = useState<TribeId | null>(null);
  const stage = active ? knowledgeOf(lore, active) : 0;
  return (
    <>
      {TRIBE_IDS.map((id) => {
        const known = knowledgeOf(lore, id);
        const seat = TRIBE_SEAT[id];
        return (
          <button
            key={id}
            type="button"
            className={`map-sigil ${active === id ? "is-active" : ""}`}
            style={{ left: `${((seat.x - MAP.x) / MAP.w) * 100}%`, top: `${((seat.y - MAP.y) / MAP.h) * 100}%` }}
            aria-label={known === 0 ? "Wappen eines unbekannten Volks" : `Wappen: ${LORE[id].name}`}
            aria-pressed={active === id}
            onClick={() => setActive(id)}
            onMouseEnter={() => setActive(id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(id)}
            onBlur={() => setActive(null)}
          >
            <TribeSigil tribe={id} stage={known} />
          </button>
        );
      })}
      {active && (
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
