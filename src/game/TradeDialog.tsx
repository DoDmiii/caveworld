import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Gem, Minus, Package, Plus, Scale, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { countOf, MERCHANT_WARES, quoteTrade, WARES, WARE_IDS, type Goods, type TradeOffer, type TradeView, type WareId } from './trade';

function GoodsPicker({ title, subtitle, goods, selected, onAdd, side }: {
  title: string;
  subtitle: string;
  goods: Goods;
  selected: Goods;
  onAdd: (id: WareId) => void;
  side: 'give' | 'take';
}) {
  const available = MERCHANT_WARES.filter(id => countOf(goods, id) > 0);
  return <section className={`trade-goods trade-${side}`} aria-label={title}>
    <header><span>{title}</span><small>{subtitle}</small></header>
    <div className="trade-goods-list">
      {available.length ? available.map(id => {
        const def = WARES[id], left = countOf(goods, id) - countOf(selected, id);
        return <button type="button" key={id} className="trade-good" disabled={left <= 0} onClick={() => onAdd(id)} aria-label={`${def.name} hinzufügen`}>
          <span className={`trade-good-icon is-${def.kind}`}>{def.kind === 'luxury' ? <Gem/> : <Package/>}</span>
          <span className="trade-good-copy"><strong>{def.name}</strong><small>{def.description}</small></span>
          <span className="trade-good-stock">×{countOf(goods, id)}</span>
          <Plus className="trade-add"/>
        </button>;
      }) : <p className="trade-empty">Hier ist nichts zum Tauschen.</p>}
    </div>
  </section>;
}

function OfferList({ title, goods, onStep }: { title: string; goods: Goods; onStep: (id: WareId, delta: number) => void }) {
  const ids = WARE_IDS.filter(id => countOf(goods, id) > 0);
  return <div className="trade-offer-list">
    <span className="trade-offer-title">{title}</span>
    {ids.length ? ids.map(id => <div className="trade-offer-row" key={id}>
      <span>{WARES[id].short}</span>
      <div><Button type="button" variant="ghost" size="icon" aria-label={`${WARES[id].name} entfernen`} onClick={() => onStep(id, -1)}><Minus/></Button><strong>{countOf(goods, id)}</strong><Button type="button" variant="ghost" size="icon" aria-label={`${WARES[id].name} erhöhen`} onClick={() => onStep(id, 1)}><Plus/></Button></div>
    </div>) : <p>Noch leer</p>}
  </div>;
}

export function TradeDialog({ trade, onClose, onTrade }: { trade: TradeView; onClose: () => void; onTrade: (offer: TradeOffer) => void }) {
  const [give, setGive] = useState<Goods>({});
  const [take, setTake] = useState<Goods>({});
  const priceFactor = trade.priceFactor ?? 1;
  const quote = useMemo(() => quoteTrade(give, take, trade.tribe, trade.ymra, trade.season, priceFactor), [give, take, trade.tribe, trade.ymra, trade.season, priceFactor]);
  const step = (side: 'give' | 'take', id: WareId, delta: number) => {
    const setter = side === 'give' ? setGive : setTake;
    const source = side === 'give' ? trade.bag : trade.stock;
    setter(old => {
      const next = Math.max(0, Math.min(countOf(source, id), countOf(old, id) + delta));
      return { ...old, [id]: next };
    });
  };
  const ratio = Math.min(1, quote.ratio);
  const accept = quote.accepted;
  return <div className="interaction-overlay trade-overlay" role="dialog" aria-modal="true" aria-label={`Handel mit ${trade.name}`} onKeyDown={e => { if (e.key === 'Escape') onClose(); }}>
    <div className="trade-panel">
      <header className="trade-heading">
        <div className="trade-seal"><ArrowLeftRight/></div>
        <div><span className="eyebrow">{trade.village} · TAUSCHHANDEL</span><h2>{trade.name}</h2><p>Keine Münzen. Nur der Wert, den eure Waren hier haben.</p></div>
        <Button variant="ghost" size="icon" aria-label="Handel schließen" onClick={onClose}><X/></Button>
      </header>
      {trade.season === 'winter' && <div className="trade-ymra">❄ Winter · Pelze, Salz, Brennholz und haltbare Nahrung sind jetzt überall mehr wert.</div>}
      {priceFactor !== 1 && <div className={`trade-ymra trade-reputation ${priceFactor > 1 ? 'is-hostile' : ''}`}><Scale/><span><strong>{trade.reputationTitle ?? 'Dein Ruf'}</strong> · {priceFactor < 1 ? `Wohlwollen senkt den geforderten Wert um ${Math.round((1 - priceFactor) * 100)} %.` : `Blutschuld erhöht den geforderten Wert um ${Math.round((priceFactor - 1) * 100)} %.`}</span></div>}
      {trade.ymra && <div className="trade-ymra"><Sparkles/> Ymra kennt die Maße und Schalen · dein Angebot zählt 25 % mehr.</div>}
      <div className="trade-market">
        <GoodsPicker title="Dein Beutel" subtitle="Wähle dein Angebot" goods={trade.bag} selected={give} side="give" onAdd={id => step('give', id, 1)}/>
        <GoodsPicker title={`${trade.name}s Waren`} subtitle={`Vorrat in ${trade.village}`} goods={trade.stock} selected={take} side="take" onAdd={id => step('take', id, 1)}/>
      </div>
      <div className="trade-balance-area">
        <OfferList title="Du gibst" goods={give} onStep={(id, d) => step('give', id, d)}/>
        <div className="trade-balance" aria-live="polite">
          <div className="trade-balance-label"><Scale/><strong>{accept ? 'Das Dorf nimmt an' : 'Die Waage ist noch nicht im Gleichgewicht'}</strong></div>
          <div className="trade-scale" aria-hidden><i style={{ width: `${ratio * 100}%` }}/><b style={{ left: '100%' }}/></div>
          <div className="trade-values"><span>{quote.offered.toFixed(1)} Wert</span><span>{quote.requested.toFixed(1)} benötigt</span></div>
          <small>{accept ? 'Der Tausch ist fair oder großzügig.' : take && quote.requested > 0 ? `Noch ${Math.max(0, quote.requested - quote.offered).toFixed(1)} Wert hinzufügen.` : 'Wähle auf beiden Seiten Waren.'}</small>
        </div>
        <OfferList title="Du erhältst" goods={take} onStep={(id, d) => step('take', id, d)}/>
      </div>
      <footer className="trade-footer">
        <p><Package/> Die Dorfvorräte füllen sich erst am nächsten Spieltag wieder auf.</p>
        <Button size="lg" disabled={!accept} onClick={() => { onTrade({ target: trade.target, give, take }); setGive({}); setTake({}); }}><Check/> Tausch besiegeln</Button>
      </footer>
    </div>
  </div>;
}
