import type { JobPosting } from '../../types/models';
import { formatSalaryRange } from '../../utils/format';
import type { CorridorBounds, CorridorPosterItem } from './types';

export const CORRIDOR_WIDTH = 10.4;
export const CORRIDOR_HEIGHT = 5.4;
export const POSTER_PAIR_SPACING = 4.6;
export const ENTRANCE_BACK_Z = 5.4;
export const FIRST_POSTER_Z = -0.8;
export const MAX_ACTIVE_JOB_POSTERS = 24;

export function buildCorridorPlan(activeJobs: JobPosting[]): {
  posters: CorridorPosterItem[];
  bounds: CorridorBounds;
} {
  const halfWidth = CORRIDOR_WIDTH / 2;
  const triggerOffset = 1.6;
  const posters: CorridorPosterItem[] = [];

  const cappedJobs = activeJobs.slice(0, MAX_ACTIVE_JOB_POSTERS);

  const pushPoster = (
    item: Omit<CorridorPosterItem, 'placement'>,
    index: number
  ) => {
    const side: -1 | 1 = index % 2 === 0 ? -1 : 1;
    const row = Math.floor(index / 2);
    const z = FIRST_POSTER_Z - row * POSTER_PAIR_SPACING;
    const wallX = side * halfWidth;
    const triggerX = side * (halfWidth - triggerOffset);

    posters.push({
      ...item,
      placement: { side, wallX, triggerX, z },
    });
  };

  if (cappedJobs.length === 0) {
    // Show welcoming placeholder posters when no active jobs exist yet
    for (let i = 0; i < 8; i += 1) {
      if (i % 2 === 0) {
        pushPoster(
          {
            id: `placeholder-slot-${i}`,
            kind: 'post_slot',
            title: 'Slot Lowongan Tersedia',
            subtitle: 'Pasang Loker di Sini',
            badgeText: 'Untuk Perusahaan & UMKM',
            accentColor: '#1D4ED8',
          },
          i
        );
      } else {
        pushPoster(
          {
            id: `placeholder-wa-${i}`,
            kind: 'whatsapp_group',
            title: 'Grup WhatsApp Loker',
            subtitle: 'Gabung Komunitas Resmi',
            badgeText: 'Update Loker Harian',
            accentColor: '#059669',
          },
          i
        );
      }
    }
  } else {
    cappedJobs.forEach((job, idx) => {
      const isRemote = job.workSystem === 'WFH';
      pushPoster(
        {
          id: `job-${job.id}`,
          kind: 'job',
          title: job.title || job.position || 'Lowongan Kerja',
          subtitle: job.companyName || 'Perusahaan',
          badgeText: job.companyId || undefined,
          salaryText: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary),
          locationText: [job.city, job.province].filter(Boolean).join(', ') || 'Indonesia',
          accentColor: isRemote ? '#059669' : '#1D4ED8',
          job,
        },
        idx
      );
    });

    // Always append helpful community & employer slots at the end of the hall
    const slotIdx = posters.length;
    pushPoster(
      {
        id: 'community-post-slot',
        kind: 'post_slot',
        title: 'Slot Lowongan Tersedia',
        subtitle: 'Pasang Loker di Sini',
        badgeText: 'ID Perusahaan CKWI',
        accentColor: '#1D4ED8',
      },
      slotIdx
    );
    pushPoster(
      {
        id: 'community-wa-group',
        kind: 'whatsapp_group',
        title: 'Grup WhatsApp Loker',
        subtitle: 'Gabung Komunitas Resmi',
        badgeText: 'Gratis • Update Harian',
        accentColor: '#059669',
      },
      slotIdx + 1
    );
  }

  const pairCount = Math.max(4, Math.ceil(posters.length / 2));
  const farEndZ = FIRST_POSTER_Z - (pairCount - 1) * POSTER_PAIR_SPACING - 4.4;
  const corridorLength = ENTRANCE_BACK_Z - farEndZ;
  const centerZ = (ENTRANCE_BACK_Z + farEndZ) / 2;

  const bounds: CorridorBounds = {
    halfWidth,
    minX: -(halfWidth - 1.55),
    maxX: halfWidth - 1.55,
    minZ: farEndZ + 1.9,
    maxZ: ENTRANCE_BACK_Z - 1.55,
    corridorLength,
    centerZ,
    height: CORRIDOR_HEIGHT,
  };

  return { posters, bounds };
}
