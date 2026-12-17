import { ScrollText } from "lucide-react";
import { legendTitle, tribeReputation, type ReputationBook } from "./reputation";
import type { TribeId } from "./tribe-registry";

const AXIS_LABEL = {
  terror: "Ehrfurcht & Terror",
  honor: "Ehre & Respekt",
  goodwill: "Handel & Wohlwollen",
  blood: "Feindschaft & Blutschuld",
} as const;

/** Public tribal reputation plus the player's private legend, kept separate in the UI. */
export function ReputationCard({ book, tribe }: { book: ReputationBook; tribe: TribeId }) {
  const rep = tribeReputation(book, tribe);
  const title = legendTitle(rep);
  return (
    <section className="reputation-card" aria-label={`Ruf bei ${tribe}`}>
      <div className="reputation-heading">
        <ScrollText size={16} />
        <div>
          <span>Deine Legende</span>
          <strong>{title}</strong>
        </div>
      </div>
      <p className="reputation-note">
        {title === "Schattenjäger"
          ? "Nur du kennst diesen Namen. Ohne Zeugen ahnt das Volk nichts von deiner Schuld."
          : "So sprechen die Siedlungen über dich. Gerüchte tragen bekannte Taten weiter."}
      </p>
      <div className="reputation-axes">
        {(Object.keys(AXIS_LABEL) as (keyof typeof AXIS_LABEL)[]).map((key) => (
          <div className={`reputation-axis is-${key}`} key={key}>
            <div>
              <span>{AXIS_LABEL[key]}</span>
              <strong>
                {key === "honor" && rep[key] > 0 ? "+" : ""}
                {rep[key]}
              </strong>
            </div>
            <progress
              aria-label={AXIS_LABEL[key]}
              max={key === "honor" ? 200 : 100}
              value={key === "honor" ? rep[key] + 100 : rep[key]}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
