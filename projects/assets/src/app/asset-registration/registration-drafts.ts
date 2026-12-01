/**
 * Asset Registration drafts (static demo): kept in memory for the browser session, shaped like the
 * Asset Registration API draft (assetRegistrationId, basicInformation, createdAt / updatedAt).
 * Save as Draft in Register Asset writes here; Asset List > Drafts lists, continues and deletes them.
 */

export interface RegistrationDraft<T = unknown> {
  /** Business id, e.g. "AR000021". */
  assetRegistrationId: string;
  basicInformation: { assetName: string; assetTag: string } | null;
  /** ISO date-time. */
  createdAt: string;
  updatedAt: string | null;
  /** The wizard step the draft was saved on. */
  step: number;
  /** Copy of the wizard's form, restored by Continue. */
  form: T;
}

const DRAFTS: RegistrationDraft[] = [];
/** Registered assets in the static register end at AR000020; drafts and new registrations continue from there. */
let nextNumber = 21;

/** Next registration id, e.g. "AR000021" (used for drafts and for registered assets). */
export function nextRegistrationId(): string {
  return `AR${String(nextNumber++).padStart(6, '0')}`;
}

export function listDrafts(): RegistrationDraft[] {
  return [...DRAFTS].sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt));
}

export function getDraft<T>(id: string): RegistrationDraft<T> | undefined {
  return DRAFTS.find((d) => d.assetRegistrationId === id) as RegistrationDraft<T> | undefined;
}

/** Creates the draft (no id) or updates it; returns its id. */
export function saveDraft<T>(id: string, name: string, tag: string, step: number, form: T): string {
  const now = new Date().toISOString();
  const copy = JSON.parse(JSON.stringify(form)) as T;
  const existing = id ? DRAFTS.find((d) => d.assetRegistrationId === id) : undefined;
  if (existing) {
    existing.basicInformation = { assetName: name, assetTag: tag };
    existing.updatedAt = now;
    existing.step = step;
    existing.form = copy;
    return existing.assetRegistrationId;
  }
  const draft: RegistrationDraft<T> = {
    assetRegistrationId: nextRegistrationId(),
    basicInformation: { assetName: name, assetTag: tag },
    createdAt: now,
    updatedAt: null,
    step,
    form: copy,
  };
  DRAFTS.push(draft);
  return draft.assetRegistrationId;
}

export function deleteDraft(id: string): void {
  const index = DRAFTS.findIndex((d) => d.assetRegistrationId === id);
  if (index !== -1) DRAFTS.splice(index, 1);
}
