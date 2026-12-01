import { Injectable, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';

const THEME_KEY = 'a360.theme';

/**
 * Light / dark theme for the app shell (header, sidebar and their menus).
 * The choice is saved in this browser and applied as `data-theme` on <html>,
 * so any stylesheet can style `[data-theme='dark']`.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly state = signal<AppTheme>(this.readSaved());
  readonly theme = this.state.asReadonly();

  constructor() {
    this.apply(this.state());
  }

  get isDark(): boolean {
    return this.state() === 'dark';
  }

  toggle(): void {
    this.set(this.isDark ? 'light' : 'dark');
  }

  set(theme: AppTheme): void {
    this.state.set(theme);
    this.apply(theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }

  private apply(theme: AppTheme): void {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', theme);
  }

  private readSaved(): AppTheme {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }
}
