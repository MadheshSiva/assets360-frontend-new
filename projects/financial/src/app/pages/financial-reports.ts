import {
  Boxes, CalendarDays, ChartColumn, ChartNoAxesColumn, Clock, Coins, FileText, History, Layers, LayoutDashboard, Recycle, Settings, SquarePen, Target,
  TrendingDown, TrendingUp, Trophy, Users, Wrench, Zap
} from 'lucide-angular';
import { FinPageConfig } from '../shared/fin.models';
import { C, MONTHS_YTD, PERIOD_YTD, bars, line, m } from './common';

export const FINANCIAL_REPORTS: FinPageConfig = {
  slug: 'financial-reports',
  title: 'Financial Reports',
  subtitle: 'Comprehensive financial reporting and analytics for assets, maintenance and lifecycle costs.',
  icon: FileText,
  period: PERIOD_YTD,
  addLabel: 'Generate Report',
  primaryTab: 2,
  actions: ['schedule', 'export'],
  kpis: [
    { label: 'Total Asset Value', value: 'INR 12,680,500', icon: Coins, tone: 'purple' },
    { label: 'Total Opex (YTD)', value: 'INR 7,942,600', icon: ChartColumn, tone: 'purple' },
    { label: 'Total Capex (YTD)', value: 'INR 4,191,900', icon: Settings, tone: 'purple' },
    { label: 'Maintenance Cost (YTD)', value: 'INR 2,183,500', icon: Wrench, tone: 'purple' },
    { label: 'TCO (Annualized)', value: 'INR 12,680,500', icon: TrendingUp, tone: 'purple' },
    { label: 'Cost vs. Last Year', value: '-6.9%', icon: TrendingDown, tone: 'green', valueTone: 'good' }
  ],
  tabs: [
    { label: 'Report Dashboard', icon: LayoutDashboard, view: { kind: 'main' } },
    { label: 'Standard Reports', icon: FileText, view: { kind: 'widgets', ids: ['available'] } },
    { label: 'Custom Reports', icon: SquarePen, view: { kind: 'layout', rows: [{ cols: '1fr', cells: [[{ type: 'builder', title: 'Custom Report Builder', icon: SquarePen }]] }] } },
    { label: 'Scheduled Reports', icon: CalendarDays, view: { kind: 'layout', rows: [{ cols: '1fr', cells: [[{ type: 'schedules', title: 'Scheduled Reports', icon: CalendarDays }]] }] } },
    { label: 'Report History', icon: History, view: { kind: 'layout', rows: [{ cols: '1fr', cells: [[{ type: 'history', title: 'Report History', icon: History }]] }] } }
  ],
  layout: [
    {
      cols: 'minmax(0, 1fr) minmax(0, 1.1fr)',
      cells: [
        [{
          type: 'donut', title: 'Cost Breakdown (YTD)', icon: ChartColumn, center: 'INR 12,680,500', centerLabel: 'Total Cost',
          slices: [
            { name: 'Maintenance Cost', value: 2_183_500, color: C.purple }, { name: 'Spare Parts Cost', value: 867_200, color: C.blue },
            { name: 'Labor Cost', value: 1_327_400, color: C.green }, { name: 'Energy Cost', value: 1_395_600, color: C.orange },
            { name: 'Downtime Cost', value: 647_900, color: C.pink }, { name: 'Others', value: 6_258_900, color: C.lavender }
          ]
        }],
        [{
          type: 'combo', title: 'Monthly Financial Trend', icon: ChartColumn, labels: MONTHS_YTD, yTitle: 'Cost (INR)',
          series: [
            bars('Total Cost (INR)', m([1.02, 1.06, 1.08, 1.1, 1.12, 1.14, 1.18, 1.16, 1.15, 1.17, 1.2])),
            line('Opex (INR)', m([0.62, 0.63, 0.64, 0.65, 0.66, 0.67, 0.73, 0.7, 0.68, 0.71, 0.74]), C.blue, 'left')
          ]
        }]
      ]
    },
    {
      cols: 'minmax(0, 1fr) minmax(0, 1.1fr)',
      cells: [
        [{
          id: 'available', type: 'reports', title: 'Available Reports', icon: FileText,
          items: [
            { title: 'Asset Financial Summary', desc: 'Overall asset value, Capex, Opex and TCO summary', icon: ChartNoAxesColumn, slug: 'net-book-value' },
            { title: 'Maintenance Cost Report', desc: 'Planned vs. unplanned maintenance cost analysis', icon: Wrench, slug: 'maintenance-cost' },
            { title: 'Spare Parts Cost Report', desc: 'Spare parts consumption and cost trend', icon: Boxes, slug: 'spare-parts-costs' },
            { title: 'Labor Cost Report', desc: 'Labor hours, cost and utilization analysis', icon: Users, slug: 'labor-cost' },
            { title: 'Energy Cost Report', desc: 'Energy consumption and cost by asset/facility', icon: Zap, slug: 'energy-cost' },
            { title: 'Downtime Cost Report', desc: 'Downtime duration and financial impact', icon: Clock, slug: 'downtime-cost' },
            { title: 'Depreciation & Book Value Report', desc: 'Depreciation, accumulated depreciation and net book value', icon: Coins, slug: 'accumulated-depreciation' },
            { title: 'Disposal & Gain/Loss Report', desc: 'Disposal transactions and gain/loss summary', icon: Recycle, slug: 'disposal-value' },
            { title: 'TCO Report', desc: 'Total cost of ownership by asset or category', icon: Layers, slug: 'total-cost-of-ownership' },
            { title: 'Budget vs. Actual Report', desc: 'CAPEX/OPEX budget utilization and variance', icon: Target, slug: 'budget-capex-planning' }
          ]
        }],
        [
          {
            type: 'table', title: 'Top 5 Assets by Total Cost', icon: Trophy, numbered: true,
            columns: [{ label: 'Asset ID' }, { label: 'Asset Name' }, { label: 'Category' }, { label: 'Total Cost (INR)', type: 'money', bar: true }],
            rows: [
              ['AST-0004', 'HVAC Chiller 120 TR', 'HVAC', 1_247_800],
              ['AST-0006', 'Air Handling Unit', 'HVAC', 856_200],
              ['AST-0012', 'Electric Forklift 2 Ton', 'Material Handling', 742_600],
              ['AST-0002', 'Diesel Generator 500 kVA', 'Power Generation', 728_400],
              ['AST-0008', 'Transformer 1 MVA', 'Electrical', 612_700]
            ]
          },
          { type: 'history', title: 'Report History', icon: History }
        ]
      ]
    }
  ]
};
