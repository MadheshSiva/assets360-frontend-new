import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule, Handshake, FileText, CircleCheck, Clock, TriangleAlert, Timer, Wrench, Plus, Copy, Upload, Download, Settings, Pencil,
  EllipsisVertical, List, LayoutGrid, Search, ChevronLeft, ChevronRight, ChartColumn, Target, Network, Headset, CalendarDays, RefreshCw,
  ShieldCheck, Info, Layers, History, CircleAlert, CircleX
} from 'lucide-angular';
import { SLAS, Sla, ESCALATION, slaClass } from '../cw.data';

type Tab = 'register' | 'definitions' | 'bycontract' | 'trends' | 'escalation' | 'reports';
type SubTab = 'details' | 'targets' | 'escalation' | 'performance' | 'history';

@Component({
  selector: 'app-sla-management',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './sla-management.html',
  styleUrls: ['../cw.css']
})
export class SlaManagement {
  readonly I = { Handshake, Plus, Copy, Upload, Download, Settings, Pencil, EllipsisVertical, List, LayoutGrid, Search, ChevronLeft, ChevronRight, Target, Network, Layers, Timer, Wrench, CircleCheck, CircleAlert, CircleX, ShieldCheck };
  readonly cls = slaClass;
  readonly rowIcons = [Handshake, Settings, Headset, CalendarDays, Wrench, RefreshCw, ShieldCheck, ChartColumn];
  readonly escalation = ESCALATION;
  readonly rows = signal<Sla[]>(SLAS);

  readonly kpis = [
    { label: 'Total SLAs', value: '24', sub: '', tone: 'purple', icon: FileText },
    { label: 'Compliant', value: '21', sub: '(87.5%)', tone: 'green', icon: CircleCheck },
    { label: 'At Risk', value: '2', sub: '(8.3%)', tone: 'amber', icon: Clock },
    { label: 'Breached', value: '1', sub: '(4.2%)', tone: 'red', icon: TriangleAlert },
    { label: 'Avg. Response Time', value: '28 min', sub: '', tone: 'purple', icon: Timer },
    { label: 'Avg. Resolution Time', value: '3 h 42 min', sub: '', tone: 'purple', icon: Wrench }
  ];
  readonly tabs: { key: Tab; label: string; icon: typeof FileText }[] = [
    { key: 'register', label: 'SLA Register', icon: List }, { key: 'definitions', label: 'SLA Definitions', icon: Target },
    { key: 'bycontract', label: 'SLAs by Contract', icon: FileText }, { key: 'trends', label: 'Performance & Trends', icon: ChartColumn },
    { key: 'escalation', label: 'Escalation Rules', icon: Network }, { key: 'reports', label: 'Reports', icon: FileText }
  ];

  tab = signal<Tab>('register'); sub = signal<SubTab>('details'); view = signal<'list' | 'grid'>('list');
  search = signal(''); contract = signal(''); service = signal(''); status = signal('');
  page = signal(1); pageSize = signal(10); selectedId = signal('s1'); checked = signal<Set<string>>(new Set()); toast = signal('');
  readonly contracts = [...new Set(SLAS.map((x) => x.contractNo))];
  readonly services = [...new Set(SLAS.map((x) => x.scope))];

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return this.rows().filter((x) => (!this.contract() || x.contractNo === this.contract()) && (!this.service() || x.scope === this.service()) && (!this.status() || x.status === this.status()) &&
      (!q || [x.name, x.contractNo, x.scope].some((t) => t.toLowerCase().includes(q))));
  });
  readonly pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())));
  readonly pageList = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));
  readonly visible = computed(() => { const s = (this.page() - 1) * this.pageSize(); return this.filtered().slice(s, s + this.pageSize()); });
  readonly sel = computed(() => this.rows().find((x) => x.id === this.selectedId()) ?? this.rows()[0]);
  readonly selIcon = computed(() => this.rowIcons[this.rows().findIndex((x) => x.id === this.sel().id) % this.rowIcons.length]);
  readonly total = computed(() => this.sel().within + this.sel().atRisk + this.sel().breached);
  readonly allChecked = computed(() => this.visible().length > 0 && this.visible().every((x) => this.checked().has(x.id)));
  readonly from = computed(() => (this.filtered().length ? (this.page() - 1) * this.pageSize() + 1 : 0));
  readonly to = computed(() => Math.min(this.page() * this.pageSize(), this.filtered().length));

  setTab(t: Tab) { this.tab.set(t); this.page.set(1); }
  filter(sig: { set(v: string): void }, v: string) { sig.set(v); this.page.set(1); }
  toggle(id: string) { const s = new Set(this.checked()); s.has(id) ? s.delete(id) : s.add(id); this.checked.set(s); }
  toggleAll() { const s = new Set(this.checked()); const all = this.allChecked(); this.visible().forEach((x) => (all ? s.delete(x.id) : s.add(x.id))); this.checked.set(s); }
  goto(p: number) { this.page.set(Math.min(Math.max(1, p), this.pages())); }
  setSize(n: string) { this.pageSize.set(+n); this.page.set(1); }
  compClass(c: number) { return c >= 95 ? 'ok' : 'warn'; }
  idx(x: Sla) { return this.rows().indexOf(x) % this.rowIcons.length; }
  act(msg: string) { this.toast.set(msg); setTimeout(() => this.toast.set(''), 2200); }
}
