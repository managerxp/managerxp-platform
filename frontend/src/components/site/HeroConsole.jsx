import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import flowBilling from '../../assets/flowxp/billing.webp';
import flowForecast from '../../assets/flowxp/forecast.webp';
import flowProfit from '../../assets/flowxp/profit.webp';

/*
 * The homepage hero's product console: CafeXP, FlowXP and RaceXP screens
 * on sample data (FlowXP shows its real screens from its demo business).
 * The tabs advance on their own until the visitor touches them. Reduced
 * motion gets still screens and no auto-advance.
 */

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n) => String(n).padStart(2, '0');
const mmss = (s) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

// One shared 1s clock for whichever screen is showing.
const useTick = () => {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduced()) return undefined;
    const id = setInterval(() => setT((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
};

// Flash an element red and fade back when `key` changes.
const useFlash = (ref, key) => {
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!ref.current || reduced()) return;
    gsap.fromTo(ref.current, { backgroundColor: 'var(--color-signal)' }, { backgroundColor: 'transparent', duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
  }, [ref, key]);
};

/* -------------------------------------------------------------- CafeXP -- */

const START = [
  ['PC-01', 2538], ['PC-02', 0], ['PC-03', 1032], ['PC-04', 3811],
  ['PC-05', 0], ['PC-06', 497], ['PC-07', 2210], ['PC-08', 0],
];
// Every few seconds one station changes: a free PC starts, a busy one ends.
const FLIPS = [4, 0, 7, 2, 5, 1];

const Station = ({ id, secs }) => {
  const ref = useRef(null);
  const busy = secs > 0;
  useFlash(ref, busy);
  return (
    <div ref={ref} className={`border p-3 transition-colors duration-500 ${busy ? 'border-signal' : 'border-sheet/15'}`}>
      <p className="text-sm text-sheet/60">{id}</p>
      <p className={`mt-3 text-xl font-semibold tabular-nums ${busy ? 'text-sheet' : 'text-sheet/35'}`}>{busy ? mmss(secs) : 'Free'}</p>
    </div>
  );
};

const CafeScreen = () => {
  const t = useTick();
  const step = Math.floor(t / 5);
  // Replay the flips up to now so the state is a pure function of t.
  const busy = new Map(START.map(([id, s]) => [id, s > 0]));
  const since = new Map(START.map(([id]) => [id, 0]));
  for (let k = 0; k < step; k += 1) {
    const id = START[FLIPS[k % FLIPS.length]][0];
    busy.set(id, !busy.get(id));
    since.set(id, (k + 1) * 5);
  }
  const rows = START.map(([id, s]) => {
    if (!busy.get(id)) return [id, 0];
    return [id, since.get(id) === 0 ? s + t : t - since.get(id) + 1];
  });
  const active = rows.filter(([, s]) => s > 0).length;
  const last = step > 0 ? START[FLIPS[(step - 1) % FLIPS.length]][0] : null;
  const takings = 12480 + step * 60 + Math.floor(t / 3) * 10;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-sm text-sheet/60">Takings today</p>
          <p className="poster-h mt-1 text-[clamp(2.25rem,3.4vw,3.25rem)]">{inr(takings)}</p>
        </div>
        <p className="pb-1 text-right text-sm text-sheet/60"><span className="text-xl font-semibold text-sheet tabular-nums">{active}</span> of 8 in session</p>
      </div>
      <div className="mt-6 grid grid-cols-4 gap-2">
        {rows.map(([id, s]) => <Station key={id} id={id} secs={s} />)}
      </div>
      <p className="mt-auto pt-5 text-sm text-sheet/60">
        {last ? `${last} ${busy.get(last) ? 'session started' : 'session closed and billed'}` : 'Floor open, 8 stations'}
      </p>
    </div>
  );
};

/* -------------------------------------------------------------- FlowXP -- */

// Real FlowXP screens from its demo business, not mock-ups.
const FLOW_SCREENS = [
  { src: flowBilling, name: 'Billing', alt: 'FlowXP billing screen in dark mode: a restaurant bill with GST worked out and payment options.' },
  { src: flowForecast, name: 'Stock forecast', alt: 'FlowXP forecast: items to order now and soon, with suggested purchases from each supplier.' },
  { src: flowProfit, name: 'Profit', alt: 'FlowXP profitability: revenue, food cost, margin and where each rupee goes, with daily revenue.' },
];

const FlowScreen = () => {
  const t = useTick();
  const k = Math.floor(t / 3) % FLOW_SCREENS.length;
  return (
    <div className="flex h-full flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden border border-sheet/15 bg-carbon">
        {FLOW_SCREENS.map((s, i) => (
          <img
            key={s.name}
            src={s.src}
            alt={i === k ? s.alt : ''}
            aria-hidden={i === k ? undefined : 'true'}
            width="1400"
            height="875"
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover object-left-top transition-opacity duration-700 ${i === k ? 'opacity-100' : 'opacity-0'}`}
          />
        ))}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {FLOW_SCREENS.map((s, i) => (
          <span key={s.name} className={i === k ? 'text-sheet' : 'text-sheet/40'}>
            {i === k && <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 bg-signal align-middle" />}
            {s.name}
          </span>
        ))}
      </p>
      <p className="mt-auto pt-3 text-sm text-sheet/60">For shops, restaurants, salons, pharmacies and more. <a href="https://flowxp.in" target="_blank" rel="noreferrer" className="link-quiet text-sheet">flowxp.in</a></p>
    </div>
  );
};

/* -------------------------------------------------------------- RaceXP -- */

const RIGS = [[83412, 410], [84105, 650], [82976, 380], [85230, 720]];
const lap = (ms) => `${Math.floor(ms / 60000)}:${pad(Math.floor((ms % 60000) / 1000))}.${String(ms % 1000).padStart(3, '0')}`;

const RaceScreen = () => {
  const t = useTick();
  const laps = RIGS.map(([base, spread], i) => {
    const n = Math.floor((t + i * 2) / 4);
    return { rig: `Rig ${i + 1}`, n, ms: base + ((n * 7919 + i * 104729) % spread) };
  });
  const best = Math.min(...laps.map((l) => l.ms));
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-baseline justify-between">
        <p className="text-xl font-semibold">Lap board</p>
        <p className="text-sm text-sheet/60">Prototype, in development</p>
      </div>
      <ul className="mt-4 border-t border-sheet/15">
        {laps.map((l) => (
          <li key={l.rig} className="grid grid-cols-[1fr_4rem_7rem] gap-4 border-b border-sheet/15 py-3 text-base">
            <span>{l.rig}</span>
            <span className="text-sheet/60 tabular-nums">L{l.n + 1}</span>
            <span className={`text-right font-semibold tabular-nums ${l.ms === best ? 'text-signal' : ''}`}>{lap(l.ms)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-5 text-sm text-sheet/60">Fastest lap in red.</p>
    </div>
  );
};

/* ------------------------------------------------------------- Console -- */

const TABS = [
  { name: 'CafeXP', job: 'Gaming cafés', Screen: CafeScreen },
  { name: 'FlowXP', job: 'Billing, stock, GST', Screen: FlowScreen },
  { name: 'RaceXP', job: 'Sim racing', Screen: RaceScreen },
];
const DWELL = 9; // seconds per tab while auto-advancing

const HeroConsole = () => {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const bar = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    if (!auto || reduced()) return undefined;
    const tw = gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: DWELL, ease: 'none', onComplete: () => setI((n) => (n + 1) % TABS.length) });
    return () => tw.kill();
  }, [i, auto]);

  useLayoutEffect(() => {
    if (reduced() || !panel.current) return;
    gsap.fromTo(panel.current, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'expo.out' });
  }, [i]);

  const pick = (k) => { setAuto(false); setI(k); };
  const onKey = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const k = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
    pick(k);
    e.currentTarget.querySelectorAll('[role="tab"]')[k]?.focus();
  };
  const { Screen } = TABS[i];

  return (
    <div className="text-sheet">
      <div role="tablist" aria-label="Products" onKeyDown={onKey} className="grid grid-cols-3 border-b border-sheet/15">
        {TABS.map((tab, k) => (
          <button
            key={tab.name}
            type="button"
            role="tab"
            id={`hc-tab-${k}`}
            aria-selected={k === i}
            aria-controls="hc-panel"
            tabIndex={k === i ? 0 : -1}
            onClick={() => pick(k)}
            className={`pb-3 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal ${k === i ? 'text-sheet' : 'text-sheet/40 hover:text-sheet/75'}`}
          >
            <span className="block text-xl font-semibold sm:text-2xl">{tab.name}</span>
            <span className="mt-0.5 hidden text-sm opacity-70 sm:block">{tab.job}</span>
          </button>
        ))}
      </div>
      <div className="relative h-0.5 -mt-px" aria-hidden="true">
        <div className="absolute inset-y-0 bg-signal transition-transform duration-300" style={{ width: `${100 / TABS.length}%`, transform: `translateX(${i * 100}%)` }}>
          <div ref={bar} className={`h-full origin-left bg-sheet/50 ${auto ? '' : 'hidden'}`} style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>
      <div id="hc-panel" role="tabpanel" aria-labelledby={`hc-tab-${i}`} ref={panel} className="min-h-[25rem] pt-6 sm:h-[23rem] sm:min-h-0">
        <Screen key={i} />
      </div>
      <p className="mt-4 text-sm text-sheet/50">Sample data, for illustration.</p>
    </div>
  );
};

export default HeroConsole;
