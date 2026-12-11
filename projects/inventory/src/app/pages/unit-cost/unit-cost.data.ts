/** Seed data for the Unit Cost screen (figures from the design). */

export type ValuationMethod = 'Weighted Average' | 'FIFO' | 'LIFO';

export interface CostHistory {
  cost: number;
  /** ISO date yyyy-mm-dd */
  date: string;
  source: 'Manual Update' | 'Purchase (GRN)' | 'Import' | 'Initial Cost';
}

export interface CostRow {
  code: string;
  method: ValuationMethod;
  unitCost: number;
  stock: number;
  warehouse: string;
  /** Newest first; the first entry is the current cost */
  history: CostHistory[];
}

export const METHODS: ValuationMethod[] = ['Weighted Average', 'FIFO', 'LIFO'];
export const METHOD_SHORT: Record<ValuationMethod, string> = { 'Weighted Average': 'Weighted Avg', FIFO: 'FIFO', LIFO: 'LIFO' };
export const WAREHOUSES = ['WH-01 – Central Warehouse', 'WH-02 – Riverside Plant Store', 'WH-03 – Tech Park Store'];

export const ROWS: CostRow[] = [
  {
    code: 'SP-000184', method: 'Weighted Average', unitCost: 28.5, stock: 250, warehouse: WAREHOUSES[0]!,
    history: [
      { cost: 28.5, date: '2026-11-27', source: 'Manual Update' },
      { cost: 27, date: '2026-10-01', source: 'Purchase (GRN)' },
      { cost: 26.5, date: '2026-08-15', source: 'Purchase (GRN)' },
      { cost: 25.8, date: '2026-06-10', source: 'Manual Update' },
      { cost: 24.9, date: '2026-04-20', source: 'Purchase (GRN)' }
    ]
  },
  {
    code: 'CS-000321', method: 'FIFO', unitCost: 95, stock: 120, warehouse: WAREHOUSES[0]!,
    history: [
      { cost: 95, date: '2026-11-25', source: 'Purchase (GRN)' },
      { cost: 92.5, date: '2026-09-12', source: 'Purchase (GRN)' },
      { cost: 90, date: '2026-06-03', source: 'Manual Update' }
    ]
  },
  {
    code: 'FL-000144', method: 'FIFO', unitCost: 42, stock: 60, warehouse: WAREHOUSES[1]!,
    history: [
      { cost: 42, date: '2026-11-20', source: 'Purchase (GRN)' },
      { cost: 40.5, date: '2026-08-28', source: 'Purchase (GRN)' }
    ]
  },
  {
    code: 'CH-000077', method: 'Weighted Average', unitCost: 110, stock: 80, warehouse: WAREHOUSES[2]!,
    history: [
      { cost: 110, date: '2026-11-15', source: 'Manual Update' },
      { cost: 106, date: '2026-07-22', source: 'Purchase (GRN)' },
      { cost: 104.5, date: '2026-03-09', source: 'Purchase (GRN)' }
    ]
  },
  {
    code: 'SP-000186', method: 'LIFO', unitCost: 75, stock: 40, warehouse: WAREHOUSES[0]!,
    history: [
      { cost: 75, date: '2026-11-10', source: 'Purchase (GRN)' },
      { cost: 72, date: '2026-08-04', source: 'Purchase (GRN)' }
    ]
  },
  {
    code: 'CS-000322', method: 'FIFO', unitCost: 18, stock: 300, warehouse: WAREHOUSES[1]!,
    history: [
      { cost: 18, date: '2026-11-05', source: 'Purchase (GRN)' },
      { cost: 17.5, date: '2026-07-15', source: 'Purchase (GRN)' }
    ]
  },
  {
    code: 'SP-000187', method: 'Weighted Average', unitCost: 45, stock: 90, warehouse: WAREHOUSES[0]!,
    history: [
      { cost: 45, date: '2026-10-30', source: 'Manual Update' },
      { cost: 43.2, date: '2026-05-18', source: 'Purchase (GRN)' }
    ]
  },
  {
    code: 'SP-000188', method: 'LIFO', unitCost: 12, stock: 150, warehouse: WAREHOUSES[2]!,
    history: [{ cost: 12, date: '2026-10-21', source: 'Purchase (GRN)' }]
  }
];

/**
 * Items outside the listed rows (the full register has 456 items). KPIs add these to the figures
 * derived from the rows so they match the design (448 costed, avg INR 285.40, value INR 1,245,300) while still reacting to edits.
 */
export const OTHER_ITEMS = {
  total: 456 - 13, // 13 = catalog items (listed rows + catalog items still without cost)
  withCost: 448 - ROWS.length,
  withoutCost: 3,
  costSum: 285.4 * 448 - ROWS.reduce((t, r) => t + r.unitCost, 0),
  value: 1_245_300 - ROWS.reduce((t, r) => t + r.unitCost * r.stock, 0)
};
