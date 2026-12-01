/** Seed data for the Supplier screen. The first five suppliers are from the design; the rest are generated deterministically. */

export type SupplierStatus = 'Active' | 'On Hold' | 'Inactive';

export interface Supplier {
  code: string;
  name: string;
  category: string;
  contact: string;
  phone: string;
  email: string;
  address: string;
  status: SupplierStatus;
  /** Empty when the supplier works without a framework contract */
  contractNo: string;
  /** ISO dates (yyyy-mm-dd) */
  contractStart: string;
  contractEnd: string;
  paymentTerms: string;
  currency: string;
  spendYtd: number;
  totalOrders: number;
  /** Percentages, 0–100 */
  onTime: number;
  quality: number;
  price: number;
  /** Out of 5 */
  rating: number;
}

export interface PurchaseOrder {
  no: string;
  date: string;
  items: number;
  amount: number;
  status: 'Received' | 'Closed' | 'Open' | 'Partially Received';
}

export interface Contact {
  name: string;
  role: string;
  phone: string;
  email: string;
  primary: boolean;
}

/** Screen date used for contract expiry (designs are dated late Nov 2026) */
export const TODAY = new Date(2026, 11, 1);
export const TOTAL_SPEND_YTD = 1_245_300;

export const CATEGORIES = ['Mechanical Spares', 'Electrical Spares', 'HVAC Spares', 'Chemicals & Fluids', 'PPE & Safety', 'Plumbing Supplies', 'Tools & Equipment', 'Cleaning Supplies'];
export const STATUSES: SupplierStatus[] = ['Active', 'On Hold', 'Inactive'];
export const PAYMENT_TERMS = ['15 Days', '30 Days', '45 Days', '60 Days', 'Advance'];
export const CURRENCIES = ['AED', 'USD', 'EUR'];
export const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

/** Which item-catalog categories each supplier category supplies */
export const CATEGORY_ITEMS: Record<string, string[]> = {
  'Mechanical Spares': ['Mechanical'],
  'Electrical Spares': ['Electrical'],
  'HVAC Spares': ['HVAC'],
  'Chemicals & Fluids': ['Chemicals', 'Consumables'],
  'PPE & Safety': ['Safety (PPE)'],
  'Plumbing Supplies': ['Utilities'],
  'Tools & Equipment': ['Mechanical', 'Electrical'],
  'Cleaning Supplies': ['Cleaning']
};

const DESIGN_SUPPLIERS: Supplier[] = [
  { code: 'SUP-0001', name: 'ABC Bearings LLC', category: 'Mechanical Spares', contact: 'Mr. Khalid Hassan', phone: '+971 4 345 6789', email: 'sales@abctings.ae', address: 'P.O. Box 12345, Dubai, UAE', status: 'Active', contractNo: 'CONT-2026-014', contractStart: '2026-01-01', contractEnd: '2027-12-31', paymentTerms: '30 Days', currency: 'AED', spendYtd: 320_500, totalOrders: 48, onTime: 96, quality: 98, price: 91, rating: 4.7 },
  { code: 'SUP-0002', name: 'Global Industrial FZC', category: 'Electrical Spares', contact: 'Ms. Priya Menon', phone: '+971 6 557 2100', email: 'orders@globalind.ae', address: 'SAIF Zone, Sharjah, UAE', status: 'Active', contractNo: 'CONT-2026-021', contractStart: '2026-03-01', contractEnd: '2027-08-31', paymentTerms: '45 Days', currency: 'AED', spendYtd: 210_400, totalOrders: 36, onTime: 93, quality: 95, price: 88, rating: 4.5 },
  { code: 'SUP-0003', name: 'TechParts Trading', category: 'HVAC Spares', contact: 'Mr. Ahmed Ali', phone: '+971 4 266 8810', email: 'info@techparts.ae', address: 'Al Quoz Industrial 3, Dubai, UAE', status: 'Active', contractNo: 'CONT-2025-087', contractStart: '2025-07-01', contractEnd: '2027-06-30', paymentTerms: '30 Days', currency: 'AED', spendYtd: 145_800, totalOrders: 29, onTime: 90, quality: 94, price: 92, rating: 4.4 },
  { code: 'SUP-0004', name: 'ChemSolutions LLC', category: 'Chemicals & Fluids', contact: 'Mr. Sanjay Rao', phone: '+971 2 551 3340', email: 'sales@chemsolutions.ae', address: 'Mussafah M-12, Abu Dhabi, UAE', status: 'On Hold', contractNo: 'CONT-2025-064', contractStart: '2025-04-01', contractEnd: '2027-03-31', paymentTerms: '60 Days', currency: 'AED', spendYtd: 88_600, totalOrders: 17, onTime: 78, quality: 86, price: 90, rating: 3.6 },
  { code: 'SUP-0005', name: 'SafeEquip Supplies', category: 'PPE & Safety', contact: 'Ms. Lina Matthew', phone: '+971 4 880 4521', email: 'hello@safeequip.ae', address: 'Dubai Investments Park, Dubai, UAE', status: 'Active', contractNo: 'CONT-2026-033', contractStart: '2026-05-01', contractEnd: '2027-04-30', paymentTerms: '30 Days', currency: 'AED', spendYtd: 64_200, totalOrders: 22, onTime: 95, quality: 97, price: 89, rating: 4.6 }
];

const NAME_A = ['Al Noor', 'Emirates', 'Gulf', 'Prime', 'Desert', 'Falcon', 'Atlas', 'Crescent', 'Pearl', 'Horizon', 'Union', 'Metro', 'Oasis', 'Royal', 'Delta', 'Zenith'];
const NAME_B = ['Industrial Supplies', 'Trading LLC', 'Engineering FZE', 'Technical Services', 'General Trading', 'Spares Co.', 'Distribution LLC'];
const PEOPLE = ['Mr. Omar Haddad', 'Ms. Sara Khan', 'Mr. Vikram Shah', 'Ms. Aisha Rahman', 'Mr. John Peters', 'Ms. Maria Lopez', 'Mr. Faisal Qureshi', 'Ms. Nadia Saeed', 'Mr. Ravi Kumar'];
const CITIES = ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah'];
// Six contracts end within 90 days of TODAY
const EXPIRING_ENDS = ['2026-12-15', '2026-12-31', '2027-01-15', '2027-01-31', '2027-02-15', '2027-02-27'];

function generated(): Supplier[] {
  const list: Supplier[] = [];
  for (let i = 0; i < 63; i++) {
    const n = i + 6;
    const name = `${NAME_A[i % NAME_A.length]} ${NAME_B[(i * 3) % NAME_B.length]}`;
    // 52 active, 5 on hold, 6 inactive (56 active overall with the design rows)
    const status: SupplierStatus = i % 9 === 4 && i < 50 ? 'Inactive' : i % 12 === 7 || i === 60 ? 'On Hold' : 'Active';
    // 37 generated contracts (42 overall)
    const hasContract = i < 37;
    const end = hasContract ? (i < 6 ? EXPIRING_ENDS[i]! : `2027-${String((i % 8) + 4).padStart(2, '0')}-30`) : '';
    const slug = name.toLowerCase().replace(/[^a-z]+/g, '').slice(0, 14);
    list.push({
      code: `SUP-${String(n).padStart(4, '0')}`,
      name: i >= NAME_A.length ? `${name} ${Math.floor(i / NAME_A.length) + 1}` : name,
      category: CATEGORIES[i % CATEGORIES.length]!,
      contact: PEOPLE[i % PEOPLE.length]!,
      phone: `+971 4 ${String(300 + ((i * 37) % 600))} ${String(1000 + ((i * 7919) % 9000))}`,
      email: `sales@${slug}.ae`,
      address: `P.O. Box ${10000 + i * 173}, ${CITIES[i % CITIES.length]}, UAE`,
      status,
      contractNo: hasContract ? `CONT-${2025 + (i % 2)}-${String(100 + i).padStart(3, '0')}` : '',
      contractStart: hasContract ? `${2025 + (i % 2)}-${String((i % 12) + 1).padStart(2, '0')}-01` : '',
      contractEnd: end,
      paymentTerms: PAYMENT_TERMS[i % 4]!,
      currency: 'AED',
      spendYtd: 4000 + ((i * 37) % 11) * 500,
      totalOrders: 3 + ((i * 5) % 14),
      onTime: 80 + ((i * 7) % 19),
      quality: 84 + ((i * 3) % 15),
      price: 78 + ((i * 11) % 20),
      rating: Math.round((3.4 + ((i * 13) % 15) / 10) * 10) / 10
    });
  }
  // The last generated supplier absorbs the remainder so total YTD spend matches the design
  const others = [...DESIGN_SUPPLIERS, ...list.slice(0, -1)].reduce((t, s) => t + s.spendYtd, 0);
  list[list.length - 1]!.spendYtd = TOTAL_SPEND_YTD - others;
  return list;
}

export const SUPPLIERS: Supplier[] = [...DESIGN_SUPPLIERS, ...generated()];

/** Purchase orders for SUP-0001 from the design (newest first); other suppliers get generated orders */
export const DESIGN_POS: PurchaseOrder[] = [
  { no: 'PO-001256', date: '15 Nov 2026', items: 5, amount: 28_400, status: 'Received' },
  { no: 'PO-001198', date: '28 Oct 2026', items: 8, amount: 56_780, status: 'Received' },
  { no: 'PO-001145', date: '10 Oct 2026', items: 4, amount: 18_250, status: 'Closed' },
  { no: 'PO-001097', date: '22 Sep 2026', items: 6, amount: 31_900, status: 'Closed' },
  { no: 'PO-001042', date: '03 Sep 2026', items: 3, amount: 12_640, status: 'Closed' },
  { no: 'PO-000988', date: '14 Aug 2026', items: 7, amount: 42_150, status: 'Closed' }
];

const PO_DATES = ['18 Nov 2026', '02 Nov 2026', '20 Oct 2026', '01 Oct 2026', '12 Sep 2026', '25 Aug 2026'];

export function purchaseOrders(s: Supplier): PurchaseOrder[] {
  if (s.code === 'SUP-0001') return DESIGN_POS;
  const seed = Number(s.code.replace(/\D/g, ''));
  const count = Math.min(6, Math.max(2, s.totalOrders % 7));
  return PO_DATES.slice(0, count).map((date, k) => ({
    no: `PO-00${1300 - seed * 7 - k * 41}`,
    date,
    items: 2 + ((seed + k * 3) % 8),
    amount: 2500 + ((seed * 131 + k * 977) % 30) * 450,
    status: k === 0 ? (seed % 2 ? 'Open' : 'Partially Received') : k === 1 ? 'Received' : 'Closed'
  }));
}

export function contacts(s: Supplier): Contact[] {
  const domain = s.email.split('@')[1] ?? 'supplier.ae';
  const seed = Number(s.code.replace(/\D/g, ''));
  return [
    { name: s.contact, role: 'Sales Manager', phone: s.phone, email: s.email, primary: true },
    { name: PEOPLE[(seed + 3) % PEOPLE.length]!, role: 'Accounts', phone: s.phone.replace(/\d{4}$/, String(2000 + ((seed * 17) % 7000))), email: `accounts@${domain}`, primary: false },
    { name: PEOPLE[(seed + 5) % PEOPLE.length]!, role: 'Logistics Coordinator', phone: s.phone.replace(/\d{4}$/, String(3000 + ((seed * 29) % 6000))), email: `logistics@${domain}`, primary: false }
  ];
}

/** 12-month delivery / quality trend ending in the supplier's current figures */
export function performanceTrend(s: Supplier): { delivery: number[]; quality: number[] } {
  const wave = (base: number, k: number) => Math.max(60, Math.min(100, base - 4 + ((k * 7 + base) % 6)));
  return {
    delivery: MONTHS.map((_, k) => (k === 11 ? s.onTime : wave(s.onTime, k))),
    quality: MONTHS.map((_, k) => (k === 11 ? s.quality : wave(s.quality, k + 3)))
  };
}
