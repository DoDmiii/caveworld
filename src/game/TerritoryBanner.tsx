import { TRIBES } from "./tribe-registry";
import type { Territory } from "./territory";
import { TribeSigil } from "./TribeSigil";

/** Short arrival banner: the people's crest, their name and the place just entered. */
export function TerritoryBanner({ territory }: { territory: Territory }) {
  return (
    <div className="territory-banner" data-tribe={territory.tribe} role="status" aria-live="polite">
      <TribeSigil tribe={territory.tribe} />
      <strong className="territory-title">{TRIBES[territory.tribe].name}</strong>
      <div className="territory-rule">
        <i />
        <span>{territory.place}</span>
        <i />
      </div>
    </div>
  );
}
