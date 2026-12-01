import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule, Settings, Download, CalendarDays, ChartColumn, List, FileText, Target, Wrench, Timer, CalendarCheck, TriangleAlert, Coins, Layers, Users,
  TrendingUp, Lightbulb, CircleCheck, Star, Headphones, Package, Monitor, UsersRound
} from 'lucide-angular';
import { PERF_KPIS, PERF_MONTHS, PERF_SLA, PERF_RES, PERF_BY_SERVICE, PERF_VENDORS, PERF_COST } from '../cw.data';

type Tab = 'overview' | 'sla' | 'service' | 'cost' | 'vendor' | 'trends';
const px = (i: number, n: number) => 40 + (i * 252) / (n - 1);

@Component({
  selector: 'app-contract-performance',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './contract-performance.html',
  styleUrls: ['../cw.css', '../cw2.css']
})
export class ContractPerformance {
  readonly I = { Settings, Download, CalendarDays, ChartColumn, FileText, Lightbulb, CircleCheck, Wrench, TrendingUp, TriangleAlert, Star };
  readonly months = PERF_MONTHS; readonly vendors = PERF_VENDORS; readonly byService = PERF_BY_SERVICE; readonly cost = PERF_COST;
  readonly kpiIcons = [Target, Wrench, Timer, CalendarCheck, TriangleAlert, Coins];
  readonly svcIcons = [Wrench, UsersRound, Headphones, Package, Monitor];
  readonly kpis = PERF_KPIS;
  readonly tabs: { key: Tab; label: string; icon: typeof List }[] = [
    { key: 'overview', label: 'Performance Overview', icon: List }, { key: 'sla', label: 'SLA Performance', icon: Target }, { key: 'service', label: 'Service Performance', icon: Wrench },
    { key: 'cost', label: 'Cost & Utilization', icon: Layers }, { key: 'vendor', label: 'Vendor Performance', icon: Users }, { key: 'trends', label: 'Trends & Insights', icon: TrendingUp }
  ];
  tab = signal<Tab>('overview'); range = signal('2026'); toast = signal('');

  /* which panels show per tab */
  private readonly show: Record<Tab, string[]> = {
    overview: ['sla', 'trend', 'wo', 'health', 'svc', 'vendor', 'cost'], sla: ['sla', 'svc', 'trend'], service: ['trend', 'wo', 'svc'],
    cost: ['cost', 'health'], vendor: ['vendor'], trends: ['trend', 'cost']
  };
  has(p: string) { return this.show[this.tab()].includes(p); }

  readonly slaBg = 'conic-gradient(#1e9a55 0 96.2%, #f5b83c 0 98.3%, #e53935 0)';
  readonly woBg = 'conic-gradient(#1e9a55 0 92.1%, #f5b83c 0 97.9%, #e53935 0)';
  readonly slaLegend = [{ l: 'Met', v: '96.2%', c: '#1e9a55' }, { l: 'At Risk', v: '2.1%', c: '#f5b83c' }, { l: 'Breached', v: '1.7%', c: '#e53935' }];
  readonly woLegend = [{ l: 'Completed on Time', v: '92.1%', c: '#1e9a55' }, { l: 'Completed Late', v: '5.8%', c: '#f5b83c' }, { l: 'Overdue', v: '2.1%', c: '#e53935' }];

  /* trend chart: viewBox 300x170; y axis 88..100 */
  private readonly ty = (v: number) => 138 - ((v - 88) / 12) * 130;
  readonly tTicks = [88, 90, 92, 94, 96, 98, 100].map((v) => ({ v: v + '%', y: this.ty(v) }));
  readonly slaPts = PERF_SLA.map((v, i) => ({ x: px(i, 12), y: this.ty(v) }));
  readonly resPts = PERF_RES.map((v, i) => ({ x: px(i, 12), y: this.ty(v) }));
  readonly slaLine = this.slaPts.map((p) => `${p.x},${p.y}`).join(' ');
  readonly resLine = this.resPts.map((p) => `${p.x},${p.y}`).join(' ');
  readonly slaArea = `40,138 ${this.slaLine} 292,138`;

  /* cost chart: bars 0..600, line 50..100% */
  readonly cTicks = [0, 100, 200, 300, 400, 500, 600].map((v) => ({ v, y: 138 - (v / 600) * 130 }));
  readonly cRight = [50, 60, 70, 80, 90, 100].map((v) => ({ v: v + '%', y: 138 - ((v - 50) / 50) * 130 }));
  readonly bars = PERF_COST.map((c, i) => { const x = 52 + i * 60; const h = (c.cost / 600) * 130; return { x, y: 138 - h, h, q: c.q, cost: c.cost, cx: x + 18, cy: 138 - ((c.util - 50) / 50) * 130 }; });
  readonly costLine = this.bars.map((b) => `${b.cx},${b.cy}`).join(' ');

  private readonly spans: Record<string, number> = { sla: 6, trend: 7, wo: 6, health: 5, svc: 7, vendor: 10, cost: 7 };
  span(p: string) { return this.tab() === 'overview' ? this.spans[p] : this.tab() === 'vendor' ? 24 : 12; }
  chip(v: number) { return v >= 95 ? '' : v >= 92 ? 'warn' : 'bad'; }
  act(msg: string) { this.toast.set(msg); setTimeout(() => this.toast.set(''), 2200); }
}
