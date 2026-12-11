import { CellValue, Row } from '../shared/fin.models';
import { toNumber } from '../shared/fin-format';
import { SAMPLE_ASSETS, SAMPLE_NOW, mockOnly } from 'shared-ui';

/** Straight-line depreciation over 8 years down to a 10% residual value (same rule as the Dashboard's book value). */
const YEAR_MS = 365.25 * 86_400_000;
const depreciation = (cost: number, purchaseDate: string): number => {
  const age = Math.max(0, (SAMPLE_NOW.getTime() - new Date(purchaseDate).getTime()) / YEAR_MS);
  return Math.round(cost * Math.min(0.9, age / 8 * 0.9));
};

/** Assets shared by the Accumulated Depreciation and Net Book Value registers: the whole shared register (60 assets). */
const BASE = (): [string, string, string, string, string, number, number, string][] =>
  mockOnly(
    () =>
      SAMPLE_ASSETS.map((a) => [
        a.tag, a.name, a.category, `${a.siteName} – ${a.zone}`, a.department, a.cost, a.status === 'Disposed' ? Math.round(a.cost * 0.9) : depreciation(a.cost, a.purchaseDate),
        a.status === 'Disposed' ? 'Disposed' : a.status === 'Active' || a.status === 'Checked Out' || a.status === 'In Storage' ? 'In Use' : 'Under Maint.'
      ]),
    []
  );

/** Fills Net Book Value and the two percentages from cost and accumulated depreciation */
export function computeBookValue(row: Row): Row {
  const cost = toNumber(row['capitalizedCost']);
  const accum = toNumber(row['accumDep']);
  const pct = (v: number): CellValue => (cost ? Math.round((v / cost) * 1000) / 10 : 0);
  return { ...row, nbv: cost - accum, pctDep: pct(accum), nbvPct: pct(cost - accum) };
}

export const DEPRECIATION_ASSETS: Row[] = BASE().map(([assetId, assetName, category, location, department, capitalizedCost, accumDep, status]) =>
  computeBookValue({ assetId, assetName, category, location, department, capitalizedCost, accumDep, status })
);

const sum = (f: (r: Row) => number) => DEPRECIATION_ASSETS.reduce((t, r) => t + f(r), 0);

/** Totals by asset category (whole register): [category, cost, accumulated depreciation, net book value] */
export const CATEGORY_BOOK_VALUES: [string, number, number, number][] = [...new Set(DEPRECIATION_ASSETS.map((r) => String(r['category'])))].map((cat) => {
  const rows = DEPRECIATION_ASSETS.filter((r) => r['category'] === cat);
  const cost = rows.reduce((t, r) => t + toNumber(r['capitalizedCost']), 0);
  const accum = rows.reduce((t, r) => t + toNumber(r['accumDep']), 0);
  return [cat, cost, accum, cost - accum];
});
export const BOOK_TOTALS = { cost: sum((r) => toNumber(r['capitalizedCost'])), accum: sum((r) => toNumber(r['accumDep'])), nbv: sum((r) => toNumber(r['nbv'])) };

/** Headline figures of the register, as the KPI tiles show them. */
const fmt = (n: number) => `INR ${Math.round(n).toLocaleString('en-US')}`;
export const BOOK_KPI = {
  count: DEPRECIATION_ASSETS.length.toLocaleString('en-US'),
  cost: fmt(BOOK_TOTALS.cost),
  accum: fmt(BOOK_TOTALS.accum),
  nbv: fmt(BOOK_TOTALS.nbv),
  nbvPct: `${(BOOK_TOTALS.cost ? (BOOK_TOTALS.nbv / BOOK_TOTALS.cost) * 100 : 0).toFixed(1)}%`,
  depPct: BOOK_TOTALS.cost ? Math.round((BOOK_TOTALS.accum / BOOK_TOTALS.cost) * 1000) / 10 : 0,
  nbvPctNum: BOOK_TOTALS.cost ? Math.round((BOOK_TOTALS.nbv / BOOK_TOTALS.cost) * 1000) / 10 : 0
};
