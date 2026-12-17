import { useState } from "react";
import { BookOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TRIBE_IDS, entryView, unlockHint, type LoreState, type TribeId } from "./lore";
import { ReputationCard } from "./ReputationCard";
import { TribeSigil } from "./TribeSigil";
import { TRIBE_SIGIL } from "./tribe-sigils";
import type { ReputationBook } from "./reputation";

const TAB: Record<TribeId, string> = {
  wenja: "Wenja", nordics: "Nordics", dragon: "Drachen", oshkora: "Oshkora", aruun: "Aruun", velka: "Velka", afrikaans: "Afrikaans",
};

const STAGE = ["Nur ein Gerücht", "Gesehen", "Kontakt gehabt", "Gut bekannt"] as const;

/** Notizbuch: ein Reiter pro Volk, Seiten schalten sich durch Begegnungen frei. */
export function LoreBook({ lore, reputation, onClose }: { lore: LoreState; reputation: ReputationBook; onClose: () => void }) {
  const [tribe, setTribe] = useState<TribeId>("wenja");
  const view = entryView(lore, tribe);
  const t = view.tribe;
  return (
    <>
      <h2 className="lore-title">
        <BookOpen size={20} /> Notizbuch
      </h2>
      <div className="lore-tabs overflow-x-auto" role="tablist" aria-label="Völker">
        {TRIBE_IDS.map((id) => {
          const known = entryView(lore, id).knowledge;
          return (
            <Button
              variant="ghost"
              key={id}
              role="tab"
              aria-label={TAB[id]}
              aria-selected={id === tribe}
              className={`lore-tab shrink-0 min-w-[58px] ${id === tribe ? "is-active" : ""}`}
              onClick={() => setTribe(id)}
            >
              {known === 0 ? <Lock size={11} /> : <img className="lore-tab-sigil" src={TRIBE_SIGIL[id]} alt="" />}{" "}
              {known === 0 ? "???" : TAB[id]}
            </Button>
          );
        })}
      </div>
      <article className="lore-page" data-tribe={tribe}>
        {view.knowledge > 0 && <img className="lore-watermark" src={TRIBE_SIGIL[tribe]} alt="" aria-hidden="true" />}
        {view.knowledge === 0 ? (
          <>
            <header className="lore-crest">
              <TribeSigil tribe={tribe} stage={0} />
              <div>
                <h3>Unbekanntes Volk</h3>
                <p className="lore-sub">Ihr Zeichen ist noch verwittert und kaum zu erkennen.</p>
              </div>
            </header>
            <p className="lore-rumor">{t.rumor}</p>
          </>
        ) : (
          <>
            <header className="lore-crest">
              <TribeSigil tribe={tribe} stage={view.knowledge} />
              <div>
                <h3>{t.name}</h3>
                <p className="lore-sub">
                  {t.subtitle} · {STAGE[view.knowledge]}
                </p>
              </div>
            </header>
            {view.sections.map((s) => (
              <section key={s.title}>
                <h4>{s.title}</h4>
                <p>{s.text}</p>
              </section>
            ))}
            {view.facts.length > 0 && (
              <dl className="lore-facts" aria-label="Auf einen Blick">
                {view.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {tribe !== "wenja" && <ReputationCard book={reputation} tribe={tribe} />}
          </>
        )}
        {view.hidden > 0 && (
          <p className="lore-hidden">
            <Lock size={11} /> {view.hidden} {view.hidden === 1 ? "Seite fehlt" : "Seiten fehlen"}{" "}
            noch. {unlockHint(view.knowledge)}
          </p>
        )}
      </article>
      <Button className="resume-button" onClick={onClose}>
        Zurück zum Spiel
      </Button>
    </>
  );
}
