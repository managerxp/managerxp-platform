import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buttonVariants } from '@heroui/react';
import gsap from 'gsap';
import Seo from '../components/site/Seo';
import ProductRows from '../components/site/ProductRows';
import HeroConsole from '../components/site/HeroConsole';
import CommandCenter from '../components/CommandCenter';
import flowBilling from '../assets/flowxp/billing.webp';
import flowForecast from '../assets/flowxp/forecast.webp';
import flowProfit from '../assets/flowxp/profit.webp';
import reefSentinel from '../assets/partners/reef-sentinel.webp';
import { industries } from '../lib/company';

/*
 * Homepage in the brand palette (sheet, carbon, one red). The hero leads with
 * the products themselves: CafeXP, FlowXP and RaceXP running on sample data in
 * a black field that bleeds off the right edge.
 */

const build = ['AI products', 'custom software', 'automation', 'integrations', 'data and dashboards', 'digital products'];
const flowScreens = [
  { src: flowBilling, name: 'Billing', note: 'Scan or search, GST worked out, cash, UPI or card.', alt: 'FlowXP billing screen in dark mode: a restaurant bill with GST worked out and payment options.' },
  { src: flowForecast, name: 'Stock forecast', note: 'What will run short, and what to order from whom.', alt: 'FlowXP forecast screen: items to order now and soon, with suggested purchases per supplier.' },
  { src: flowProfit, name: 'Profit', note: 'What sales actually leave after food cost, fees and expenses.', alt: 'FlowXP profitability screen: revenue, food cost, margin and daily revenue.' },
];

const Dot = () => <span className="text-signal">.</span>;

const LINES = ['Software for', 'businesses that', ['never stop', true]];

const Headline = () => (
  <span className="block">
    {LINES.map((l) => {
      const [text, dot] = Array.isArray(l) ? l : [l, false];
      return (
        <span key={text} className="-mb-[0.12em] block overflow-hidden pb-[0.12em] lg:whitespace-nowrap">
          <span className="hl-line block">
            {text}
            {dot && <span className="hl-dot inline-block text-signal">.</span>}
          </span>
        </span>
      );
    })}
  </span>
);

const primary = `${buttonVariants({ variant: 'primary', size: 'lg' })} h-[52px] px-6 text-base font-semibold`;

const Home = () => {
  const heroRef = useRef(null);

  // Entrance: the field wipes in from the right edge, the headline lines rise
  // out of their masks, the full stop lands, then the copy and the console.
  // Everything is visible without it: these are from() tweens on content that
  // is already laid out, and reduced motion skips them.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(heroRef);
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from(q('.hero-bleed'), { scaleX: 0, transformOrigin: '100% 50%', duration: 1.1 }, 0)
        .from(q('.hl-line'), { yPercent: 105, duration: 1, stagger: 0.09 }, 0.15)
        .from(q('.hl-dot'), { scale: 0, transformOrigin: '50% 80%', duration: 0.6, ease: 'back.out(3)' }, 0.75)
        .from(q('.hero-copy'), { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.08 }, 0.55)
        .from(q('.hero-console'), { y: 24, autoAlpha: 0, duration: 0.8, ease: 'power2.out' }, 0.8);
    });
    return () => mm.revert();
  }, []);

  return (
    <div className="bg-sheet font-display text-carbon antialiased">
      <Seo
        title="ManagerXP | Software for businesses that never stop"
        description="ManagerXP designs and builds AI-powered products and custom systems for operations that run in real time. Makers of CafeXP, RaceXP and FlowXP."
        path="/"
      />

      {/* Hero: the words on the sheet, the products running on a black field. */}
      <section ref={heroRef} aria-labelledby="hero-title" className="overflow-x-clip">
        <div className="wrap lg:grid lg:min-h-[calc(100svh-4.5rem)] lg:max-h-[56rem] lg:grid-cols-12 lg:gap-x-8">
          <div className="pb-10 pt-10 sm:pt-14 lg:col-span-6 lg:self-center lg:py-16">
            <h1 id="hero-title" className="poster-h text-[clamp(3rem,12.5vw,4.75rem)] lg:text-[clamp(4rem,5.6vw,5.75rem)]">
              <Headline />
            </h1>
            <p className="hero-copy mt-8 max-w-[38ch] text-lg leading-snug sm:text-xl">
              ManagerXP designs and builds AI-powered products and custom systems for operations that run in real time.
            </p>
            <div className="hero-copy mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link to="/contact" className={primary}>Build with ManagerXP</Link>
              <Link to="/solutions" className="link-quiet text-lg font-semibold">Explore solutions</Link>
            </div>
          </div>
          <div className="relative -mx-5 px-5 py-10 sm:-mx-10 sm:px-10 lg:col-span-6 lg:mx-0 lg:flex lg:items-center lg:py-12 lg:pl-10 lg:pr-0">
            <div aria-hidden="true" className="hero-bleed absolute inset-y-0 left-0 right-0 bg-carbon lg:-right-[50vw]" />
            <div className="hero-console relative w-full">
              <HeroConsole />
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      <section aria-labelledby="built-title" className="wrap py-14 sm:py-20">
        <h2 id="built-title" className="text-lg font-semibold">What we have built</h2>
        <div className="mt-6">
          <ProductRows />
        </div>
      </section>

      {/* Proof: the real product, live */}
      <section aria-labelledby="proof-title" className="bg-carbon text-sheet">
        <div className="wrap py-16 sm:py-20">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <h2 id="proof-title" className="poster-h text-[clamp(2.25rem,4.4vw,4rem)] md:col-span-7">
              The products are the proof<Dot />
            </h2>
            <p className="max-w-[42ch] text-lg leading-snug text-sheet/70 md:col-span-5">
              CafeXP runs gaming cafés live: every PC session timed, billed and watched from one console. This is it, running on sample data.
            </p>
          </div>
          <div className="mt-12 sm:mt-16">
            <CommandCenter />
          </div>

          {/* FlowXP: its real screens, from its demo business. */}
          <div className="mt-20 grid gap-6 border-t border-sheet/15 pt-10 md:grid-cols-12 md:items-end">
            <h3 className="poster-h text-[clamp(1.75rem,3vw,2.75rem)] md:col-span-7">FlowXP, as it runs today<Dot /></h3>
            <p className="max-w-[42ch] text-lg leading-snug text-sheet/70 md:col-span-5">
              Billing, stock and GST for shops, restaurants, salons, pharmacies and more. Real screens from its demo business, <a href="https://flowxp.in" target="_blank" rel="noreferrer" className="link-quiet text-sheet">flowxp.in</a>.
            </p>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {flowScreens.map((s) => (
              <figure key={s.name}>
                <img src={s.src} alt={s.alt} width="1400" height="875" loading="lazy" decoding="async" className="aspect-[16/10] w-full border border-sheet/15 bg-carbon object-cover object-left-top" />
                <figcaption className="mt-3 text-base"><span className="font-semibold">{s.name}.</span> <span className="text-sheet/70">{s.note}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* What we build for you */}
      <section aria-labelledby="build-title" className="wrap py-16 sm:py-20">
        <h2 id="build-title" className="text-lg font-semibold">What we build for you</h2>
        <p className="mt-6 max-w-[28ch] text-[clamp(2rem,3.6vw,3.5rem)] font-[750] leading-[1.02] tracking-[-0.045em]">
          {build.map((b, i) => (
            <React.Fragment key={b}>
              {i === 0 ? b.charAt(0).toUpperCase() + b.slice(1) : b}
              {i < build.length - 1 ? ', ' : ''}
            </React.Fragment>
          ))}
          <Dot />
        </p>
        <div className="mt-12 grid gap-6 border-t border-carbon pt-6 md:grid-cols-12">
          <p className="max-w-[56ch] text-lg leading-snug text-graphite md:col-span-8">
            For {industries.map((n) => n.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}: anywhere off-the-shelf software falls short.
          </p>
          <div className="md:col-span-4 md:text-right">
            <Link to="/solutions" className="link-arrow text-lg">
              How we work <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Partnership */}
      <section aria-labelledby="partner-title" className="wrap pb-16 sm:pb-20">
        <div className="grid items-center gap-8 border-t border-carbon pt-10 md:grid-cols-12">
          <h2 id="partner-title" className="text-lg font-semibold md:col-span-3">In partnership with</h2>
          <a href="https://www.reefsentinel.com/" target="_blank" rel="noreferrer" className="block w-fit md:col-span-4">
            <img src={reefSentinel} alt="Reef Sentinel" width="640" height="142" loading="lazy" decoding="async" className="h-12 w-auto sm:h-14" />
          </a>
          <p className="max-w-[44ch] text-lg leading-snug text-graphite md:col-span-5">
            Hotel management, OTA connectivity and travel-agent bookings in one system.{' '}
            <a href="https://www.reefsentinel.com/" target="_blank" rel="noreferrer" className="link-quiet font-semibold text-carbon">reefsentinel.com</a>
          </p>
        </div>
      </section>

      {/* Close */}
      <section aria-labelledby="close-title" className="bg-carbon text-sheet">
        <div className="wrap py-16 sm:py-20">
          <p className="text-lg text-sheet/70">Have a problem software should solve?</p>
          <h2 id="close-title" className="mt-4">
            <Link to="/contact" className="poster-h group inline-flex flex-wrap items-center gap-x-6 text-[clamp(2.75rem,5.8vw,5.75rem)] hover:text-signal">
              <span>Let's build it<Dot /></span>
              <ArrowRight aria-hidden="true" className="h-[0.55em] w-[0.55em] transition-transform group-hover:translate-x-3" strokeWidth={2.25} />
            </Link>
          </h2>
          <p className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-lg text-sheet/70">
            <a href="mailto:managerxp2026@gmail.com" className="link-quiet hover:text-sheet">managerxp2026@gmail.com</a>
            <a href="tel:+919679549136" className="link-quiet hover:text-sheet">+91 96795 49136</a>
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
