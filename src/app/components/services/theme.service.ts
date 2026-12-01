import { Injectable, NgZone, inject, signal } from '@angular/core';
import { applyDarkColours } from './dark-contrast';

export type AppTheme = 'light' | 'dark';

/** The user's own choice (moon / sun button). Absent: the app follows the browser / OS theme. */
const CHOICE_KEY = 'a360.theme.choice';

/**
 * Light / dark theme for the whole app (header, sidebar and every page), applied as `data-theme` on <html>
 * (styles: src/styles.css and the header / sidebar stylesheets).
 *
 * It follows the browser's theme (prefers-color-scheme) and switches live when that changes. The moon / sun
 * button overrides it for this browser until the browser theme changes again: the latest change wins.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly zone = inject(NgZone);
  private readonly media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  private readonly state = signal<AppTheme>(this.readChoice() ?? this.systemTheme());
  readonly theme = this.state.asReadonly();

  constructor() {
    this.apply(this.state());
    // Browser / OS theme changed: follow it (and drop the user's earlier choice)
    this.media?.addEventListener('change', (e) => {
      this.clearChoice();
      this.state.set(e.matches ? 'dark' : 'light');
      this.apply(this.state());
    });
  }

  get isDark(): boolean {
    return this.state() === 'dark';
  }

  toggle(): void {
    this.set(this.isDark ? 'light' : 'dark');
  }

  /** The user's choice: kept for this browser until the browser theme changes. */
  set(theme: AppTheme): void {
    this.state.set(theme);
    this.apply(theme);
    try {
      localStorage.setItem(CHOICE_KEY, theme);
    } catch {}
  }

  private apply(theme: AppTheme): void {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', theme);
    // Every page gets dark colours (its observer and listeners must not trigger change detection)
    this.zone.runOutsideAngular(() => applyDarkColours(theme === 'dark'));
  }

  private systemTheme(): AppTheme {
    return this.media?.matches ? 'dark' : 'light';
  }

  private readChoice(): AppTheme | null {
    try {
      const v = localStorage.getItem(CHOICE_KEY);
      return v === 'dark' || v === 'light' ? v : null;
    } catch {
      return null;
    }
  }

  private clearChoice(): void {
    try {
      localStorage.removeItem(CHOICE_KEY);
    } catch {}
  }
}
