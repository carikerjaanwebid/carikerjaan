import type { JobPosting } from '../../types/models';

export type CorridorPosterKind = 'job' | 'post_slot' | 'whatsapp_group';

export interface CorridorPosterPlacement {
  /** Corridor side: -1 = left wall (-X), +1 = right wall (+X) */
  side: -1 | 1;
  /** Wall surface X position where the poster is mounted */
  wallX: number;
  /** Inward point X slightly off the wall for distance/proximity checks */
  triggerX: number;
  /** Z coordinate along the corridor */
  z: number;
}

export interface CorridorPosterItem {
  id: string;
  kind: CorridorPosterKind;
  title: string;
  subtitle: string;
  badgeText?: string;
  salaryText?: string;
  locationText?: string;
  accentColor: string;
  placement: CorridorPosterPlacement;
  job?: JobPosting;
}

export interface JoystickVector {
  /** Horizontal input: -1 (left) to +1 (right) */
  x: number;
  /** Vertical input: -1 (backward) to +1 (forward) */
  y: number;
}

export interface CorridorBounds {
  halfWidth: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  corridorLength: number;
  centerZ: number;
  height: number;
}
