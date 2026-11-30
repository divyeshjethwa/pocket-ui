/**
 * Made-up sample data for Table stories and tests. Names, numbers and emails
 * are invented (example.com / 555 numbers) and generated from a fixed seed,
 * so every run and screenshot shows the same rows.
 */

function seeded(seed: number) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const first = [
  'Ava',
  'Noah',
  'Mia',
  'Arjun',
  'Zara',
  'Leo',
  'Isla',
  'Kai',
  'Priya',
  'Ethan',
  'Sofia',
  'Omar',
  'Lena',
  'Ravi',
  'Chloe',
  'Mateo',
  'Hana',
  'Yusuf',
  'Nina',
  'Theo',
];
const last = [
  'Patel',
  'Okafor',
  'Lindqvist',
  'Moreau',
  'Tanaka',
  'Silva',
  'Fischer',
  'Nguyen',
  'Kowalski',
  'Haddad',
  'Rossi',
  'Mensah',
  'Ivanova',
  'Carter',
  'Sato',
  'Dubois',
  'Khan',
  'Murphy',
  'Costa',
  'Berg',
];
const companies = [
  'Northwind',
  'Lumen Labs',
  'Brightline',
  'Orbital',
  'Pinecrest',
  'Quanta',
  'Harbor & Co',
  'Fieldnote',
];

function pick<T>(rand: () => number, list: readonly T[]): T {
  return list[Math.floor(rand() * list.length)] as T;
}

function phone(rand: () => number) {
  const n = () => Math.floor(rand() * 10);
  return `+1 (555) ${n()}${n()}${n()}-${n()}${n()}${n()}${n()}`;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'active' | 'invited' | 'blocked';
  lastContacted: Date;
}

export interface CallLog {
  id: string;
  name: string;
  number: string;
  type: 'incoming' | 'outgoing' | 'missed';
  /** Seconds. */
  duration: number;
  date: Date;
  note: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: 'Audio' | 'Wearables' | 'Accessories' | 'Home';
  price: number;
  stock: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  lastActive: Date;
}

const BASE_DATE = new Date('2026-11-30T10:00:00Z').getTime();

export function makeContacts(count = 48, seed = 7): Contact[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const name = `${pick(rand, first)} ${pick(rand, last)}`;
    return {
      id: `c${i + 1}`,
      name,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
      phone: phone(rand),
      company: pick(rand, companies),
      status: pick(rand, ['active', 'active', 'active', 'invited', 'blocked'] as const),
      lastContacted: new Date(BASE_DATE - Math.floor(rand() * 60) * 86_400_000),
    };
  });
}

const notes = [
  'Asked about the annual plan.',
  'Left a voicemail; will call back Monday.',
  'Follow up with a quote by Friday.',
  'Wanted to reschedule the demo.',
  'Confirmed delivery address.',
];

export function makeCallLogs(count = 64, seed = 11): CallLog[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const type = pick(rand, ['incoming', 'outgoing', 'outgoing', 'missed'] as const);
    return {
      id: `call${i + 1}`,
      name: `${pick(rand, first)} ${pick(rand, last)}`,
      number: phone(rand),
      type,
      duration: type === 'missed' ? 0 : 15 + Math.floor(rand() * 1800),
      date: new Date(BASE_DATE - Math.floor(rand() * 14 * 24 * 60) * 60_000),
      note: pick(rand, notes),
    };
  });
}

const productNames: Record<Product['category'], string[]> = {
  Audio: ['Studio Headphones', 'Pocket Speaker', 'Noise-Cancelling Buds'],
  Wearables: ['Fitness Band', 'Smart Ring', 'Sport Watch'],
  Accessories: ['USB-C Charger', 'Travel Case', 'MagSafe Stand'],
  Home: ['Smart Bulb', 'Air Sensor', 'Desk Lamp'],
};

export function makeProducts(count = 30, seed = 3): Product[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const category = pick(rand, ['Audio', 'Wearables', 'Accessories', 'Home'] as const);
    return {
      id: `p${i + 1}`,
      name: `${pick(rand, productNames[category])} ${['S', 'Pro', 'Max', 'Mini', '2'][i % 5]}`,
      sku: `PUI-${String(1000 + i * 7)}`,
      category,
      price: Math.round((9 + rand() * 340) * 100) / 100,
      stock: Math.floor(rand() * 120) - 10 < 0 ? 0 : Math.floor(rand() * 120),
    };
  });
}

export function makeUsers(count = 26, seed = 5): User[] {
  const rand = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const name = `${pick(rand, first)} ${pick(rand, last)}`;
    return {
      id: `u${i + 1}`,
      name,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`,
      role: pick(rand, ['Admin', 'Editor', 'Viewer', 'Viewer'] as const),
      lastActive: new Date(BASE_DATE - Math.floor(rand() * 30 * 24) * 3_600_000),
    };
  });
}

/** "4:05" for a call duration in seconds. */
export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
