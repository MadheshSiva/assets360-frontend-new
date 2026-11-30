import { Injectable, inject, signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AuthService } from 'shared-ui';
import { CURRENT_USER } from '../shared/admin-common';
import { AdminUser, UserStatus } from './user-management.model';
import { seedUsers } from './user-management.data';

/** Result of a password reset (same shape as the identity service's ResetPasswordResponse). */
export interface ResetPasswordResult {
  message: string;
  /** Only when a password was generated: shown once, never stored */
  temporaryPassword: string | null;
  sessionsEnded: number;
}

/** The administrator role (full access); the last active one can't be suspended or deleted. */
const ADMIN_ROLE = 'System Administrator';

/** A readable, demo-only temporary password: letters and digits, 12 characters. */
function temporaryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pw = '';
  for (let i = 0; i < 10; i++) pw += chars[Math.floor(Math.random() * chars.length)];
  return `${pw}${Math.floor(Math.random() * 10)}${chars[Math.floor(Math.random() * 24)]}`;
}

/** A readable message for a failed user action. */
export function apiErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/** DEMO MODE: users live in memory, seeded from user-management.data.ts; changes last for the session. */
@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly auth = inject(AuthService);

  private readonly users = signal<AdminUser[]>(seedUsers().sort((a, b) => b.created.localeCompare(a.created)));
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  /** The signed-in administrator's account, matched by email (the demo administrator when nobody matches). */
  get currentUserId(): string | null {
    const email = (this.auth.getUserEmail() || '').toLowerCase();
    return this.users().find((u) => u.email.toLowerCase() === email)?.id ?? this.users().find((u) => u.id === CURRENT_USER.id)?.id ?? null;
  }

  load(): void {
    // the list is already in memory
  }

  all(): AdminUser[] {
    return this.users();
  }

  find(id: string | null): AdminUser | undefined {
    return id ? this.users().find((u) => u.id === id) : undefined;
  }

  count(status?: UserStatus): number {
    return status ? this.users().filter((u) => u.status === status).length : this.users().length;
  }

  emailTaken(email: string, exceptId: string | null): boolean {
    const e = email.trim().toLowerCase();
    return this.users().some((u) => u.email.toLowerCase() === e && u.id !== exceptId);
  }

  usernameTaken(username: string, exceptId: string | null): boolean {
    const n = username.trim().toLowerCase();
    return !!n && this.users().some((u) => u.username.toLowerCase() === n && u.id !== exceptId);
  }

  employeeIdTaken(employeeId: string, exceptId: string | null): boolean {
    const e = employeeId.trim().toUpperCase();
    return this.users().some((u) => u.employeeId.toUpperCase() === e && u.id !== exceptId);
  }

  /** Next free EMP-#### number. */
  nextEmployeeId(): string {
    const max = this.users().reduce((m, u) => Math.max(m, Number(u.employeeId.replace(/\D/g, '')) || 0), 0);
    return `EMP-${String(max + 1).padStart(4, '0')}`;
  }

  /** Adds the user to the in-memory list. The password is accepted but not stored in the demo. */
  create(user: AdminUser, password?: string): Observable<AdminUser> {
    const max = this.users().reduce((m, u) => Math.max(m, Number(u.id.replace(/\D/g, '')) || 0), 0);
    const now = new Date().toISOString();
    const saved: AdminUser = {
      ...user,
      id: `USR-${String(max + 1).padStart(6, '0')}`,
      // the sign-in name defaults to the email; a password gives the user a sign-in account
      username: user.username?.trim() || user.email.trim(),
      loginAccountId: password ? `ACC-${String(max + 5001).padStart(6, '0')}` : user.loginAccountId ?? null,
      created: user.created || now,
      invitedAt: user.status === 'Pending' ? user.invitedAt ?? now : user.invitedAt
    };
    this.users.update((list) => [saved, ...list]);
    return of(saved);
  }

  update(user: AdminUser, password?: string): Observable<AdminUser> {
    const saved: AdminUser = { ...user, loginAccountId: user.loginAccountId ?? (password ? `ACC-${user.id.replace(/\D/g, '')}` : null) };
    this.users.update((list) => list.map((u) => (u.id === saved.id ? saved : u)));
    return of(saved);
  }

  /** Changes details without a save round-trip (e.g. the invitation date after a resend). */
  patchLocal(user: AdminUser): void {
    this.users.update((list) => list.map((u) => (u.id === user.id ? user : u)));
  }

  /**
   * Static demo of the identity service's password reset: without a password a temporary one is generated and returned
   * once; with one, it is accepted (not stored). The user's sessions count as signed out.
   */
  resetPassword(user: AdminUser, newPassword?: string): Observable<ResetPasswordResult> {
    const sessionsEnded = user.status === 'Active' && user.lastLogin ? 1 + (user.name.length % 3) : 0;
    return of({
      message: newPassword ? 'Password updated.' : 'Temporary password generated.',
      temporaryPassword: newPassword ? null : temporaryPassword(),
      sessionsEnded
    });
  }

  remove(id: string): Observable<void> {
    this.users.update((list) => list.filter((u) => u.id !== id));
    return of(undefined);
  }

  /** Why an account can't be suspended or deleted: yourself, or the last active Administrator. */
  lockoutReason(user: AdminUser, removing: string[] = [user.id]): string | null {
    if (user.id === this.currentUserId) return 'You can’t suspend or delete your own account.';
    const isAdmin = (u: AdminUser) => u.primaryRole === ADMIN_ROLE || u.secondaryRoles.includes(ADMIN_ROLE);
    if (isAdmin(user) && user.status === 'Active') {
      const others = this.users().filter((u) => isAdmin(u) && u.status === 'Active' && !removing.includes(u.id));
      if (!others.length) return `${user.name} is the last active ${ADMIN_ROLE}.`;
    }
    return null;
  }
}
