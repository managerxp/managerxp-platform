import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/*
 * The homepage hero's product console: CafeXP, FlowXP, HealthXP and RaceXP screens
 * on sample data.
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

// FlowXP's point: make the bill, then it tells you what to do next. A bill
// fills in line by line and gets paid; beside it, the daily note cycles.
// The note lines are FlowXP's own demo-business examples (flowxp.in).
const BILL = [['Milk 1L', 68], ['Bread', 45], ['Basmati rice 5kg', 520], ['Detergent 1kg', 189]];
const NOTE = [
  ['What happened', 'Sales are up 16.6% on the last 30 days.'],
  ['Needs a look', "One cashier's discounts are 2.9% of sales. Everyone else gives 0.2%."],
  ['Suggested', '10 items are at their reorder point. Order before the weekend.'],
];

const FlowScreen = () => {
  const t = useTick();
  const step = reduced() ? 6 : t % 8; // 0-3 lines arrive, 4-7 paid
  const lines = BILL.slice(0, Math.min(BILL.length, step + 1));
  const total = lines.reduce((s, [, p]) => s + p, 0);
  const paid = step >= 5;
  const k = reduced() ? 0 : Math.floor(t / 3) % NOTE.length;
  const payRef = useRef(null);
  useFlash(payRef, paid);

  return (
    <div className="flex h-full flex-col">
      <p className="poster-h text-[clamp(1.5rem,2.3vw,2rem)]">Billing that tells you what to do next<span className="text-signal">.</span></p>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="flex justify-between text-sm text-sheet/60"><span>Bill 1042</span><span>Counter 1</span></p>
          <ul className="mt-2 border-t border-sheet/15 text-base">
            {lines.map(([name, p]) => (
              <li key={name} className="flex justify-between border-b border-sheet/15 py-1.5"><span>{name}</span><span className="tabular-nums">{inr(p)}</span></li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="text-sm text-sheet/60">Total, GST included</span>
            <span className="text-2xl font-semibold">{inr(total)}</span>
          </div>
          <p ref={payRef} className={`mt-2 px-2 py-1 text-sm ${paid ? 'text-sheet' : 'text-sheet/40'}`}>{paid ? 'Paid by UPI. Stock and GST updated.' : 'Adding items'}</p>
        </div>
        <div>
          <p className="text-sm text-sheet/60">Today's note</p>
          <ul className="mt-2 border-t border-sheet/15">
            {NOTE.map(([head, body], i) => (
              <li key={head} className={`border-b border-sheet/15 py-2 transition-colors duration-500 ${i === k ? 'text-sheet' : 'hidden text-sheet/35 sm:block'}`}>
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden="true" className={`inline-block h-2 w-2 ${i === k ? 'bg-signal' : 'bg-sheet/25'}`} />{head}
                </p>
                <p className="mt-1 text-sm leading-snug">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-auto pt-4 text-sm text-sheet/60">For shops, restaurants, salons, pharmacies and more. <a href="https://flowxp.in" target="_blank" rel="noreferrer" className="link-quiet text-sheet">flowxp.in</a></p>
    </div>
  );
};

/* ------------------------------------------------------------ HealthXP -- */

// HealthXP's point: one record from front desk to ledger. Five OPD tokens
// move through the hospital; each second one of them takes the next step.
const STAGES = ['Check-in', 'Vitals', 'Doctor', 'Lab', 'Pharmacy', 'Billing'];
const EVENTS = [
  'checked in, token issued',
  'vitals recorded, sent to the doctor',
  'seen by the doctor, lab tests ordered',
  'lab results back with the doctor',
  'medicines dispensed from the prescription',
  'bill paid by UPI, posted to accounts',
];
// When a patient finishes billing, the next one takes the row with a new token.
const PATIENTS = [['General medicine', 4], ['Paediatrics', 2], ['Orthopaedics', 1], ['ENT', 5], ['Gynaecology', 0]];

const HealthScreen = () => {
  const t = useTick();
  const n = PATIENTS.length;
  const rows = PATIENTS.map(([dept, base], i) => {
    const step = base + Math.floor((t + i) / n);
    const visit = Math.floor(step / STAGES.length);
    return [`T-${String(21 + i + visit * n).padStart(3, '0')}`, dept, step % STAGES.length, i];
  });
  const moved = rows[(n - (t % n)) % n];

  return (
    <div className="flex h-full flex-col">
      <p className="poster-h text-[clamp(1.5rem,2.3vw,2rem)]">One record, front desk to ledger<span className="text-signal">.</span></p>
      <p className="mt-4 flex justify-between text-sm text-sheet/60"><span>OPD today</span><span>Check-in to billing</span></p>
      <ul className="mt-2 border-t border-sheet/15">
        {rows.map(([token, dept, stage, row]) => (
          <li key={row} className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 border-b border-sheet/15 py-2.5 text-base">
            <span className="font-semibold tabular-nums">{token}</span>
            <span className="truncate text-sheet/70">{dept}</span>
            <span className="flex items-center gap-3">
              <span className="hidden w-20 text-right text-sm sm:inline">{STAGES[stage]}</span>
              <span aria-hidden="true" className="flex gap-1">
                {STAGES.map((st, k) => (
                  <span key={st} className={`h-2 w-3 transition-colors duration-200 sm:w-4 ${k === stage ? 'bg-signal' : k < stage ? 'bg-sheet/70' : 'bg-sheet/15'}`} />
                ))}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-4 text-sm text-sheet/60">
        <span className="text-sheet">{moved[0]}</span> {EVENTS[moved[2]]}. <a href="https://health.managerxp.com/" target="_blank" rel="noreferrer" className="link-quiet text-sheet">health.managerxp.com</a>
      </p>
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
  { name: 'HealthXP', job: 'Hospitals', Screen: HealthScreen },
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
      <div role="tablist" aria-label="Products" onKeyDown={onKey} className="grid grid-cols-4 gap-x-3 border-b border-sheet/15">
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
            <span className="block text-base font-semibold sm:text-xl lg:text-2xl">{tab.name}</span>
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
