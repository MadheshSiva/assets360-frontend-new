/**
 * Dark theme for every page of every module. The pages are light designs with their own colours, so instead of a
 * stylesheet per page this reads each element's real colours and replaces only the light ones:
 * - white / light-grey surfaces become near-black, pastel tints become dark tints of the same hue;
 * - dark text becomes light, coloured text is lifted so it stays readable on the dark surfaces;
 * - light borders and chart grid lines become subtle dark lines;
 * - vivid colours (purple buttons, status colours, badges, chart series) are kept exactly as designed.
 * The header bar and the sidebar have their own dark design and are left alone, as are photos and maps.
 * Overrides are inline `!important` values, recorded so the light theme restores the original styles.
 */

type Rgba = [number, number, number, number];
type Saved = Map<string, [string, string]>;

/** Not touched: own dark design (header, sidebar), maps and media. */
const SKIP = '.sidebar, .topbar-shell, .leaflet-container, img, video, canvas, iframe, app-alert-popups';
/** The page frame: one dark background behind the cards, as in the reference design. */
const FRAME = 'html, body, app-root, app-layout, .main-area, .layout-content, .topbar-bar, .layout-shell';
const FRAME_BG = 'rgb(11, 11, 15)';

const saved = new Map<Element, Saved>();
/** Elements recoloured only while hovered (their hover style is light). */
const hovered = new Set<Element>();
let observer: MutationObserver | null = null;
let on = false;

/** Turns the dark colours on (dark theme) or restores the pages' own colours (light theme). */
export function applyDarkColours(enable: boolean): void {
  if (typeof document === 'undefined' || enable === on) return;
  on = enable;
  if (enable) {
    document.documentElement.style.colorScheme = 'dark';
    recolour(document.documentElement);
    walk(document.body, true);
    observer = new MutationObserver(onMutations);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('mouseover', onOver, true);
    document.addEventListener('mouseout', onOut, true);
  } else {
    observer?.disconnect();
    observer = null;
    document.removeEventListener('mouseover', onOver, true);
    document.removeEventListener('mouseout', onOut, true);
    for (const el of Array.from(saved.keys())) restore(el);
    hovered.clear();
    document.documentElement.style.colorScheme = 'light';
  }
}

// ===== tree walking =====

function onMutations(list: MutationRecord[]): void {
  for (const m of list) {
    if (m.type === 'childList') {
      m.addedNodes.forEach((n) => n instanceof Element && walk(n, true));
    } else if (m.target instanceof Element && !m.target.closest(SKIP)) {
      // state change (selected row, active tab …): read its own colours again
      walk(m.target, false, true);
    }
  }
}

/** Recolours `root` and its descendants (parents first, so inherited text colours are already light). */
function walk(root: Element, withAncestors: boolean, refresh = false): void {
  if (withAncestors && root.parentElement && !saved.has(root.parentElement)) recolour(root.parentElement);
  if (root.closest(SKIP)) return;
  const list = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of list) {
    if (el.closest(SKIP)) continue;
    if (!refresh) {
      recolour(el);
      continue;
    }
    // Read the element's own colours again. Transitions are paused meanwhile: otherwise the computed value would be
    // the start of a fade from the dark override back to the light colour, and the light colour would be missed.
    const style = (el as HTMLElement).style;
    if (!style) continue;
    const t = [style.getPropertyValue('transition'), style.getPropertyPriority('transition')];
    style.setProperty('transition', 'none', 'important');
    restore(el);
    recolour(el);
    if (t[0]) style.setProperty('transition', t[0], t[1]);
    else style.removeProperty('transition');
  }
}

function recolour(el: Element): void {
  if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
  const s = getComputedStyle(el);
  if (el.matches(FRAME)) {
    set(el, 'background-color', FRAME_BG);
    set(el, 'color', 'rgb(236, 236, 241)');
    return;
  }
  if (el instanceof SVGElement) {
    if (el instanceof SVGSVGElement) return;
    paint(el, s, 'fill');
    paint(el, s, 'stroke');
    return;
  }
  surface(el, s);
  text(el, s);
  border(el, s);
}

// ===== colour rules =====

function surface(el: HTMLElement, s: CSSStyleDeclaration): void {
  const image = s.backgroundImage;
  if (image && image !== 'none' && image.includes('gradient')) {
    const stops = (image.match(/rgba?\([^)]+\)/g) ?? []).map(parse).filter((c): c is Rgba => !!c);
    // a light gradient (soft card / header wash) becomes a flat dark surface; vivid gradients stay
    if (stops.length && stops.every((c) => c[3] < 0.15 || isLightSurface(c))) {
      set(el, 'background-image', 'none');
      const first = stops.find((c) => c[3] >= 0.15) ?? stops[0];
      set(el, 'background-color', css(darkSurface(first)));
    }
    return;
  }
  const bg = parse(s.backgroundColor);
  if (bg && bg[3] >= 0.15 && isLightSurface(bg)) set(el, 'background-color', css(darkSurface(bg)));
}

function text(el: HTMLElement, s: CSSStyleDeclaration): void {
  const c = parse(s.color);
  if (!c) return;
  const next = lightText(c);
  if (next) set(el, 'color', css(next));
}

function border(el: HTMLElement, s: CSSStyleDeclaration): void {
  for (const side of ['top', 'right', 'bottom', 'left']) {
    if (parseFloat(s.getPropertyValue(`border-${side}-width`)) <= 0) continue;
    const c = parse(s.getPropertyValue(`border-${side}-color`));
    if (c && isLightSurface(c)) set(el, `border-${side}-color`, css(darkLine(c)));
  }
  const o = parse(s.outlineColor);
  if (o && s.outlineStyle !== 'none' && isLightSurface(o)) set(el, 'outline-color', css(darkLine(o)));
}

/** SVG charts: dark labels become light, light grid lines / tracks become dark; series colours stay. */
function paint(el: SVGElement, s: CSSStyleDeclaration, prop: 'fill' | 'stroke'): void {
  const c = parse(s.getPropertyValue(prop));
  if (!c || c[3] === 0) return;
  if (isLightSurface(c)) set(el, prop, css(prop === 'fill' && el.tagName.toLowerCase() !== 'text' ? darkSurface(c) : darkLine(c)));
  else {
    const t = lightText(c);
    if (t) set(el, prop, css(t));
  }
}

/** White, light grey or a pastel tint (not a vivid colour). */
function isLightSurface(c: Rgba): boolean {
  const [, s, l] = hsl(c);
  return (s < 0.25 && l > 0.6) || l > 0.82;
}

function darkSurface(c: Rgba): Rgba {
  const [h, s, l] = hsl(c);
  // white → #141418-ish cards; pastel tints keep their hue as a dark tint
  const nl = 0.075 + (1 - l) * 0.8;
  const neutral = s < 0.12;
  return rgb(neutral ? 240 : h, neutral ? 0.1 : Math.min(0.55, s * 0.6), nl, c[3]);
}

function darkLine(c: Rgba): Rgba {
  const [h, s, l] = hsl(c);
  const neutral = s < 0.12;
  return rgb(neutral ? 240 : h, neutral ? 0.06 : Math.min(0.45, s * 0.5), 0.16 + (1 - l) * 0.45, c[3]);
}

/** Dark text → light; coloured text lifted so it reads on dark surfaces; light text unchanged. */
function lightText(c: Rgba): Rgba | null {
  const [h, s, l] = hsl(c);
  // grey and very dark (navy, near-black) text: near-white, with only a hint of its hue
  if (s < 0.25 || l < 0.34) return l < 0.62 ? rgb(h, Math.min(s, 0.3) * 0.4, 0.95 - l * 0.5, c[3]) : null;
  // coloured text (purple links, green / red values): same hue, light enough to read on dark surfaces
  return l < 0.66 ? rgb(h, Math.min(1, s), Math.max(0.72, l + 0.25), c[3]) : null;
}

// ===== hover (light hover backgrounds on rows, menu items …) =====

function onOver(e: Event): void {
  let el = e.target instanceof Element ? e.target : null;
  for (let i = 0; el && el !== document.body && i < 6; i++, el = el.parentElement) {
    if (el.closest(SKIP) || hovered.has(el)) continue;
    const s = getComputedStyle(el);
    const bg = parse(s.backgroundColor);
    // its current (hover) background is light: it wasn't when the page was recoloured
    if (bg && bg[3] >= 0.15 && isLightSurface(bg) && el instanceof HTMLElement) {
      hovered.add(el);
      setHover(el, 'background-color', css(darkSurface(bg)));
    }
  }
}

function onOut(e: Event): void {
  const to = (e as MouseEvent).relatedTarget as Node | null;
  for (const el of Array.from(hovered)) {
    if (to && el.contains(to)) continue;
    hovered.delete(el);
    const h = (el as HTMLElement).style;
    if (h.getPropertyValue('--dk-hover')) {
      h.removeProperty('background-color');
      h.removeProperty('--dk-hover');
    }
  }
}

function setHover(el: HTMLElement, prop: string, value: string): void {
  if (saved.get(el)?.has(prop)) return;
  el.style.setProperty('--dk-hover', '1');
  el.style.setProperty(prop, value, 'important');
}

// ===== inline overrides =====

function set(el: Element, prop: string, value: string): void {
  const style = (el as HTMLElement).style;
  let rec = saved.get(el);
  if (!rec) saved.set(el, (rec = new Map()));
  if (!rec.has(prop)) rec.set(prop, [style.getPropertyValue(prop), style.getPropertyPriority(prop)]);
  style.setProperty(prop, value, 'important');
}

function restore(el: Element): void {
  const rec = saved.get(el);
  if (!rec) return;
  const style = (el as HTMLElement).style;
  for (const [prop, [value, priority]] of rec) {
    if (value) style.setProperty(prop, value, priority);
    else style.removeProperty(prop);
  }
  saved.delete(el);
}

// ===== colour maths =====

function parse(c: string): Rgba | null {
  if (!c) return null;
  let m = c.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/);
  if (m) return [+m[1], +m[2], +m[3], alpha(m[4])];
  m = c.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/);
  if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255, alpha(m[4])];
  return null;
}

function alpha(a: string | undefined): number {
  if (a === undefined) return 1;
  return a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a);
}

function css(c: Rgba): string {
  return c[3] >= 1 ? `rgb(${c[0]}, ${c[1]}, ${c[2]})` : `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})`;
}

function hsl([r, g, b]: Rgba): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function rgb(h: number, s: number, l: number, a: number): Rgba {
  const k = (n: number) => (n + h / 30) % 12;
  const f = (n: number) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255), a];
}
