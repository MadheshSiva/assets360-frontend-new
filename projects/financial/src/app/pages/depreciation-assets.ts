import { CellValue, Row } from '../shared/fin.models';
import { toNumber } from '../shared/fin-format';

/** Assets shared by the Accumulated Depreciation and Net Book Value registers */
const BASE: [string, string, string, string, string, number, number][] = [
  ['AST-000245', 'Chiller – 300 TR', 'HVAC', 'Tower A – Plant Room', 'Facilities', 580_000, 193_333],
  ['AST-000318', 'AHU Unit – 03', 'HVAC', 'Tower B – L16', 'Facilities', 158_000, 52_667],
  ['AST-000411', 'DG Set – 500 kVA', 'Electrical', 'Main Site – Utility', 'Engineering', 840_000, 280_000],
  ['AST-000275', 'Elevator – 01', 'ELV', 'Tower A – Core', 'Facilities', 397_000, 132_333],
  ['AST-000522', 'CCTV System', 'Security', 'Campus – Zone 1', 'Security', 214_500, 64_350],
  ['AST-000633', 'Compressor – 02', 'Mechanical', 'Central Plant', 'Engineering', 248_000, 82_667],
  ['AST-000246', 'Fire Panel', 'Fire & Safety', 'Tower B – L10', 'Facilities', 94_500, 31_500],
  ['AST-000601', 'UPS – 60 kVA', 'Electrical', 'Data Center', 'IT', 128_500, 42_833],
  ['AST-000297', 'Door Controller', 'Access Control', 'Main Gate', 'Security', 45_500, 15_167],
  ['AST-000189', 'Server – 03', 'IT', 'Data Center', 'IT', 142_000, 47_333]
];

/** Fills Net Book Value and the two percentages from cost and accumulated depreciation */
export function computeBookValue(row: Row): Row {
  const cost = toNumber(row['capitalizedCost']);
  const accum = toNumber(row['accumDep']);
  const pct = (v: number): CellValue => (cost ? Math.round((v / cost) * 1000) / 10 : 0);
  return { ...row, nbv: cost - accum, pctDep: pct(accum), nbvPct: pct(cost - accum) };
}

export const DEPRECIATION_ASSETS: Row[] = BASE.map(([assetId, assetName, category, location, department, capitalizedCost, accumDep]) =>
  computeBookValue({ assetId, assetName, category, location, department, capitalizedCost, accumDep, status: 'In Use' })
);

/** Totals by asset category (whole register, not just the rows on screen) */
export const CATEGORY_BOOK_VALUES: [string, number, number, number][] = [
  ['HVAC', 18_260_000, 6_086_667, 12_173_333],
  ['Electrical', 28_750_000, 9_583_333, 19_166_667],
  ['Mechanical', 26_400_000, 8_800_000, 17_600_000],
  ['ELV', 12_950_000, 4_316_667, 8_633_333],
  ['Security', 8_750_000, 2_916_667, 5_833_333],
  ['IT', 7_610_000, 2_536_667, 5_073_333],
  ['Fire & Safety', 4_680_000, 1_560_000, 3_120_000],
  ['Access Control', 3_450_000, 1_150_000, 2_300_000]
];
export const BOOK_TOTALS = { cost: 126_850_000, accum: 42_360_000, nbv: 84_490_000 };
