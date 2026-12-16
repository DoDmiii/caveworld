import { Shield } from "lucide-react";
import { GUARD_POST_IDS, GUARD_POST_LABEL, type GuardPostId } from "./guards";
import type { CampGuard, CampRole, CampSupplyStatus } from "./world";
import { TASK_KINDS, taskLabel, TASKS, type TaskKind } from "./tasks";

const ROLE_HINT: Record<TaskKind, string> = {
  none: "Ruht und hilft im Alltag",
  wood: "Bringt Holz in die Vorratskiste",
  stone: "Bringt Steine und Feuerstein",
  forage: "Bringt Beeren und Fasern",
  trap: "Legt Schlingen, liefert Fleisch",
  tan: "Gerbt Felle zu Lederriemen (Fasern)",
  heal: "Braucht Beeren + Fasern aus der Kiste; Salben heilen alle am Feuer",
};

/** Lagerverwaltung: jeder Lagerkrieger bekommt einen Wachposten. */
export function CampManager({ guards, canHere, onAssign, roles, salves, onRole, supply }: { supply?: CampSupplyStatus | undefined; guards: CampGuard[]; canHere: boolean; onAssign: (id: string, post: GuardPostId) => void; roles: CampRole[]; salves: boolean; onRole: (id: string, role: TaskKind) => void }) {
  return (
    <>
      {supply && <>
        <h2 className="lore-title">Versorgung</h2>
        <section className={`camp-supply is-${supply.level}`} aria-label="Lagerversorgung">
          <header><strong>Stimmung: {supply.label}</strong><em>{supply.mood}/100</em></header>
          <div className="camp-supply-bar" role="meter" aria-label="Zufriedenheit im Lager" aria-valuemin={0} aria-valuemax={100} aria-valuenow={supply.mood}><i style={{ width: `${supply.mood}%` }} /></div>
          <p className="camp-manage-hint">{supply.mouths === 0 ? "Heute Abend isst niemand im Lager." : `Abends essen ${supply.mouths} ${supply.mouths === 1 ? "Person" : "Personen"} aus der Vorratskiste (Gebratenes, Fleisch, Beeren). Die Vorräte reichen für ${supply.days === 0 ? "keinen vollen Abend" : supply.days === 1 ? "1 Abend" : `${supply.days} Abende`}.`} {supply.level === "content" ? "Zufriedene Leute bringen 20 % mehr Ertrag und fassen Vertrauen." : supply.level === "hungry" ? "Hungrige Leute bringen deutlich weniger Ertrag." : "Volle Abende heben die Stimmung, leere drücken sie."}</p>
        </section>
      </>}
      <h2 className="lore-title">Stammesrollen</h2>
      <p className="camp-manage-hint">Jedes Mitglied im Lager übernimmt eine Rolle. Gerber und Heiler brauchen ihren Arbeitsplatz im Lager (Baumenü). Abends versammeln sich alle am Feuer. {salves ? "Salben sind bereit: Wunden am Lagerfeuer heilen schneller." : ""}</p>
      <div className="camp-manage-list">
        {roles.length === 0 && <p className="camp-manage-hint">Im Lager lebt noch niemand.</p>}
        {roles.map((r) => (
          <section key={r.id} className="camp-guard" aria-label={`Rolle für ${r.name}`}>
            <header><strong>{r.name}</strong><em>{r.away ? "Folgt dir gerade" : r.lack ? `${r.label} · braucht ${r.lack}` : r.label}</em></header>
            <div className="camp-guard-posts">
              {TASK_KINDS.map((k) => (
                <button key={k} type="button" className={`camp-post ${r.role === k ? "is-active" : ""}`} aria-pressed={r.role === k} title={ROLE_HINT[k]} onClick={() => onRole(r.id, k)}>
                  {k === "none" ? "Keine" : taskLabel(k)}{k !== "none" && TASKS[k].needs ? " ⚒" : ""}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      <h2 className="lore-title"><Shield size={20} /> Lagerverwaltung</h2>
      <p className="camp-manage-hint">Lege fest, wo deine Krieger Wache stehen. Bei Alarm kämpfen sie und kehren danach auf ihren Posten zurück. Wer bei den Gefangenen steht, verhindert Fluchtversuche.</p>
      <div className="camp-manage-list">
        {guards.length === 0 && <p className="camp-manage-hint">Im Lager leben noch keine Krieger.</p>}
        {guards.map((g) => (
          <section key={g.id} className="camp-guard" aria-label={`Wachposten für ${g.name}`}>
            <header><strong>{g.name}</strong><em>{g.away ? "Folgt dir gerade" : g.label}</em></header>
            <div className="camp-guard-posts">
              {GUARD_POST_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`camp-post ${g.post === id ? "is-active" : ""}`}
                  aria-pressed={g.post === id}
                  disabled={id === "here" && !canHere}
                  title={id === "here" && !canHere ? "Nur innerhalb des Lagers" : undefined}
                  onClick={() => onAssign(g.id, id)}
                >
                  {GUARD_POST_LABEL[id]}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
