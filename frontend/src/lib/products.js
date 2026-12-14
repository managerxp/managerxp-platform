import { Gamepad2, Flag, Sparkles, HeartPulse } from 'lucide-react';

/*
 * The ManagerXP products, in one place. The nav dropdown, the homepage
 * product cards, the /products hub and the footer all read this, so a product
 * is described (and FlowXP and HealthXP are treated as external, new tab) the same way
 * everywhere. `stations` are the product's real modules.
 */
export const PRODUCTS = [
  {
    id: 'cafexp',
    Icon: Gamepad2,
    name: 'CafeXP',
    category: 'Gaming Café Management',
    description:
      'An intelligent management platform designed to simplify gaming café operations, session management, billing, customer management, and business analytics.',
    stations: ['Sessions', 'Billing', 'Stations', 'F&B stock', 'Staff', 'Analytics', 'AI'],
    status: 'available',
    statusLabel: 'Available',
    to: '/products/cafexp',
    cta: 'Explore CafeXP',
  },
  {
    id: 'racexp',
    Icon: Flag,
    name: 'RaceXP',
    category: 'Sim Racing Technology',
    description:
      'A technology platform for sim racing environments, combining telemetry insights, racing operations, and intelligent management capabilities.',
    stations: ['Telemetry', 'Race sessions', 'Lap timing', 'Venue ops'],
    status: 'development',
    statusLabel: 'In development',
    to: '/products/racexp',
    cta: 'Explore RaceXP',
  },
  {
    id: 'flowxp',
    Icon: Sparkles,
    name: 'FlowXP',
    category: 'Billing, Stock and GST Software',
    description:
      'AI billing, inventory and GST software for Indian businesses: shops, restaurants, salons, pharmacies and more, with a daily note on what to do next.',
    stations: ['Billing', 'Stock', 'GST', 'Customers', 'AI insights'],
    status: 'available',
    statusLabel: 'Available',
    href: 'https://flowxp.in',
    domain: 'flowxp.in',
    external: true,
    cta: 'Explore FlowXP',
  },
  {
    id: 'healthxp',
    Icon: HeartPulse,
    name: 'HealthXP',
    category: 'Hospital Management Software (HIMS)',
    description:
      'A hospital information system that connects OPD, IPD, lab, pharmacy, billing and accounts, so a patient is registered once and nothing is typed twice. Ayushman Bharat (ABDM) integration is in sandbox testing.',
    stations: ['OPD and queue', 'IPD and beds', 'Lab', 'Pharmacy', 'Billing', 'Accounts', 'ABDM (testing)'],
    status: 'available',
    statusLabel: 'Available',
    href: 'https://health.managerxp.com/',
    domain: 'health.managerxp.com',
    external: true,
    cta: 'Explore HealthXP',
  },
];
