import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

/** unsupported: no notifications in this browser; default: not asked yet; denied: blocked; enabled: turned on. */
export type DesktopAlertsState = 'unsupported' | 'default' | 'denied' | 'disabled' | 'enabled';

/** An IoT alert shown as an in-app pop-up and, when allowed, a desktop notification. */
export interface DesktopAlertMessage {
  type: 'iot-alert';
  alertId: string;
  title: string;
  body: string;
  severity?: string;
  sound: boolean;
  number: number;
  url?: string;
  raisedAt?: string;
  /** Used by the full-stack build to acknowledge through the Tracking service; unused in the static demo. */
  actionUrl?: string;
  actionToken?: string;
}

/**
 * Desktop notifications for IoT alerts, static demo version.
 *
 * The full-stack build subscribes the browser to Web Push from the Tracking service. The demo has no server, so
 * nothing is pushed: `alerts$` only emits alerts passed to `raise()` (for example by a demo page), and
 * Acknowledge / Remind me always succeed locally. The public API matches the full-stack service.
 */
@Injectable({ providedIn: 'root' })
export class DesktopAlertsService {
  state: DesktopAlertsState = this.supported ? (Notification.permission === 'granted' ? 'enabled' : Notification.permission === 'denied' ? 'denied' : 'default') : 'unsupported';
  /** Alerts raised while this tab is open. */
  readonly alerts$ = new Subject<DesktopAlertMessage>();
  /** Play the in-app sound (the shell turns it off with the user's "Notification sound" preference). */
  soundEnabled = true;

  get supported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  /** Nothing to register in the demo. */
  async init(): Promise<void> {}

  /** Asks the browser for notification permission (needs a click). */
  async enable(): Promise<boolean> {
    if (!this.supported) return false;
    const permission = await Notification.requestPermission();
    this.state = permission === 'granted' ? 'enabled' : permission === 'denied' ? 'denied' : 'default';
    return this.state === 'enabled';
  }

  /** Stops desktop notifications on this browser. */
  async disable(): Promise<void> {
    if (this.supported) this.state = 'disabled';
  }

  /** Shows a demo alert: the in-app pop-up, a desktop notification when enabled, and the sound. */
  raise(alert: DesktopAlertMessage): void {
    this.alerts$.next(alert);
    if (this.state === 'enabled') {
      try {
        new Notification(alert.title, { body: alert.body, tag: `iot-alert-${alert.alertId}` });
      } catch {
        // some browsers only allow notifications from a service worker
      }
    }
    if (alert.sound && this.soundEnabled) this.playSound();
  }

  /** Acknowledge / Remind me: recorded locally in the demo. */
  async act(_alert: DesktopAlertMessage, _action: 'acknowledge' | 'remind'): Promise<boolean> {
    return true;
  }

  /** Short two-tone chime (Web Audio; no sound file needed). */
  playSound(): void {
    try {
      const Ctx = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
      const ctx = new Ctx();
      const tone = (freq: number, start: number, length: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime + start + length + 0.05);
      };
      tone(880, 0, 0.25);
      tone(1320, 0.18, 0.35);
      setTimeout(() => ctx.close(), 1000);
    } catch {
      // audio blocked until the user interacts with the page
    }
  }
}
