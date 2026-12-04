import React from 'react';

/*
 * FlowXP's three jobs, drawn in the site palette on sample data: make the
 * bill, know what to order, see what you really earn.
 */

const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

const Panel = ({ name, note, children }) => (
  <figure className="flex flex-col">
    <div className="flex-1 border border-sheet/15 p-5">{children}</div>
    <figcaption className="mt-3 text-base"><span className="font-semibold">{name}.</span> <span className="text-sheet/70">{note}</span></figcaption>
  </figure>
);

const Row = ({ a, b, dim, strong }) => (
  <li className={`flex justify-between gap-4 border-b border-sheet/15 py-2 ${dim ? 'text-sheet/60' : ''} ${strong ? 'font-semibold' : ''}`}>
    <span>{a}</span><span className="tabular-nums">{b}</span>
  </li>
);

const BILL = [['Milk 1L × 2', 136], ['Basmati rice 5kg', 520], ['Detergent 1kg', 189], ['Biscuits × 3', 90]];
const STOCK = [
  ['Milk 1L', 1, 'Order 40'],
  ['Bread', 2, 'Order 25'],
  ['Basmati rice 5kg', 6, 'Order 10'],
  ['Detergent 1kg', 12, 'Enough'],
];
const PROFIT = [['Cost of goods', 61], ['Fees and expenses', 17], ['What you keep', 22]];

const BillPanel = () => {
  const total = BILL.reduce((s, [, p]) => s + p, 0);
  return (
    <>
      <p className="flex justify-between text-sm text-sheet/60"><span>Bill 1043</span><span>Counter 1</span></p>
      <ul className="mt-2 border-t border-sheet/15 text-base">
        {BILL.map(([a, b]) => <Row key={a} a={a} b={inr(b)} />)}
        <Row a="CGST + SGST" b="included" dim />
      </ul>
      <p className="mt-4 flex items-baseline justify-between"><span className="text-sm text-sheet/60">Total</span><span className="text-3xl font-semibold">{inr(total)}</span></p>
      <div className="mt-4 grid grid-cols-3 text-center text-sm">
        {['Cash', 'UPI', 'Card'].map((m) => (
          <span key={m} className={`border py-2 ${m === 'UPI' ? 'border-signal bg-signal-deep text-sheet' : 'border-sheet/15 text-sheet/70'}`}>{m}</span>
        ))}
      </div>
    </>
  );
};

const StockPanel = () => (
  <>
    <p className="flex justify-between text-sm text-sheet/60"><span>Runs out in</span><span>Before the weekend</span></p>
    <ul className="mt-2 border-t border-sheet/15 text-base">
      {STOCK.map(([item, days, act]) => (
        <li key={item} className="border-b border-sheet/15 py-2">
          <p className="flex justify-between gap-4"><span>{item}</span><span className={days <= 2 ? 'font-semibold text-signal' : 'text-sheet/60'}>{act}</span></p>
          <div className="mt-1.5 flex items-center gap-3">
            <span className="h-1 flex-1 bg-sheet/10"><span className={`block h-full ${days <= 2 ? 'bg-signal' : 'bg-sheet/50'}`} style={{ width: `${Math.min(100, days * 8)}%` }} /></span>
            <span className="w-14 text-right text-sm text-sheet/60 tabular-nums">{days} {days === 1 ? 'day' : 'days'}</span>
          </div>
        </li>
      ))}
    </ul>
  </>
);

const ProfitPanel = () => (
  <>
    <p className="flex justify-between text-sm text-sheet/60"><span>Last 30 days</span><span>Sales</span></p>
    <p className="mt-1 text-right text-3xl font-semibold">{inr(486200)}</p>
    <div className="mt-4 flex h-3" aria-hidden="true">
      {PROFIT.map(([n, pct], i) => (
        <span key={n} className={i === 2 ? 'bg-signal' : i === 0 ? 'bg-sheet/50' : 'bg-sheet/20'} style={{ width: `${pct}%` }} />
      ))}
    </div>
    <ul className="mt-4 border-t border-sheet/15 text-base">
      {PROFIT.map(([n, pct], i) => <Row key={n} a={n} b={`${pct}%`} strong={i === 2} />)}
    </ul>
  </>
);

const FlowPanels = () => (
  <div className="grid gap-6 md:grid-cols-3">
    <Panel name="Billing" note="Scan or search, GST worked out, cash, UPI or card."><BillPanel /></Panel>
    <Panel name="Stock forecast" note="What will run short, and what to order."><StockPanel /></Panel>
    <Panel name="Profit" note="What sales actually leave after cost, fees and expenses."><ProfitPanel /></Panel>
  </div>
);

export default FlowPanels;
