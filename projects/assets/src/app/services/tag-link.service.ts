import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { ASSET_RECORDS } from 'shared-ui';
import { HIERARCHY_ROOT, HierarchyNode } from '../asset-hierarchy/asset-hierarchy.data';

/** A tag from Tracking & IoT → Tag Management, with the asset it is linked to. */
export interface LinkedTag {
  tagId: string;
  status: string;
  /** Asset ID of the linked asset (e.g. AR000012); null when the tag is not linked. */
  assetRegistrationId: string | null;
  /** The linked asset's code / tag and name. */
  assetCode: string | null;
  assetName: string | null;
}

/** Passive parts with no tracking tag fitted: locating them shows the "No tag linked" popup. */
const NO_TAG = new Set(['FDT-00045', 'FLB-00118', 'SDL-00061', 'CLF-00067']);

/** Static demo: every registered asset and every tagged component in the hierarchy has a BLE tag linked. */
function linkedTags(): LinkedTag[] {
  const tags: LinkedTag[] = ASSET_RECORDS.filter((a) => a.status !== 'Disposed').map((a) => ({
    tagId: `BLE-${String(4000 + a.id)}`,
    status: 'Active',
    assetRegistrationId: `AR${String(a.id).padStart(6, '0')}`,
    assetCode: a.tag,
    assetName: a.name,
  }));
  const known = new Set(tags.map((t) => t.assetCode));
  let n = 4500;
  const visit = (node: HierarchyNode) => {
    if (node.kind === 'asset' && node.tag && !known.has(node.tag) && !NO_TAG.has(node.tag.toUpperCase())) {
      tags.push({ tagId: `BLE-${n++}`, status: 'Active', assetRegistrationId: node.tag, assetCode: node.tag, assetName: node.name });
    }
    node.children.forEach(visit);
  };
  visit(HIERARCHY_ROOT);
  return tags;
}

/**
 * Which tag (if any) is linked to an asset (static Tag Management data). Used before blinking or live tracking
 * an asset, so an asset without a tag gets a message instead.
 */
@Injectable({ providedIn: 'root' })
export class TagLinkService {
  /** Every tag that is linked to an asset. */
  linkedTags(): Observable<LinkedTag[]> {
    return of(linkedTags()).pipe(delay(200));
  }

  /** The tag linked to an asset, matched by its asset tag / code, Asset ID or (last) its name. */
  static findFor(tags: LinkedTag[], asset: { tag: string; name: string }): LinkedTag | null {
    const tag = asset.tag.trim().toUpperCase();
    const name = asset.name.trim().toLowerCase();
    return (
      (tag && tags.find((t) => (t.assetCode ?? '').trim().toUpperCase() === tag || (t.assetRegistrationId ?? '').toUpperCase() === tag)) ||
      (name && tags.find((t) => (t.assetName ?? '').trim().toLowerCase() === name)) ||
      null
    );
  }
}
