import { Component, ElementRef, HostListener, ViewChild, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ASSET_RECORDS, AssetRecord } from 'shared-ui';
import { A360Section, buildAsset360 } from './asset-360.data';

/**
 * Tab fixed in the bottom-right corner of the screen. Clicking it expands a panel from the right edge that lists the
 * assets of the Asset List (Asset Name, Asset Tag / ID) with a search box; clicking the tab again (or Esc) collapses it.
 * Clicking an asset widens the panel to its Asset 360° View (a summary of every module for that asset).
 */
@Component({
  selector: 'app-asset-quick-panel',
  standalone: true,
  templateUrl: './asset-quick-panel.html',
  styleUrls: ['./asset-quick-panel.css'],
  host: { '[class.is-wide]': 'view() !== null' }
})
export class AssetQuickPanel {
  @ViewChild('searchBox') private searchBox?: ElementRef<HTMLInputElement>;

  private readonly router = inject(Router);

  readonly open = signal(false);
  /** Asset whose 360° view is shown; null shows the list */
  readonly selectedTag = signal<string | null>(null);
  readonly imageFailed = signal(false);
  readonly query = signal('');
  /** Snapshot of the Asset List, refreshed each time the panel opens (assets can be added or removed meanwhile). */
  private readonly assets = signal<AssetRecord[]>([]);

  readonly total = computed(() => this.assets().length);
  readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const all = this.assets();
    return q ? all.filter((a) => a.name.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q)) : all;
  });

  readonly view = computed(() => {
    const tag = this.selectedTag();
    const asset = tag ? this.assets().find((a) => a.tag === tag) : undefined;
    return asset ? buildAsset360(asset) : null;
  });

  toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }
    this.selectedTag.set(null);
    this.assets.set([...ASSET_RECORDS]);
    this.open.set(true);
    setTimeout(() => this.searchBox?.nativeElement.focus(), 250);
  }

  close(): void {
    this.open.set(false);
    this.selectedTag.set(null);
  }

  showAsset(asset: AssetRecord): void {
    this.imageFailed.set(false);
    this.selectedTag.set(asset.tag);
  }

  backToList(): void {
    this.selectedTag.set(null);
    setTimeout(() => this.searchBox?.nativeElement.focus(), 50);
  }

  /** Opens the module page behind a section card (for /assets/* pages, for this asset) and closes the panel */
  openSection(section: A360Section): void {
    const tag = this.selectedTag();
    this.close();
    this.router.navigate([section.link], section.withTag && tag ? { queryParams: { tag } } : {});
  }

  onSearch(value: string): void {
    this.query.set(value);
  }

  clearSearch(): void {
    this.query.set('');
    this.searchBox?.nativeElement.focus();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (!this.open()) return;
    if (this.selectedTag()) this.backToList();
    else this.close();
  }
}
