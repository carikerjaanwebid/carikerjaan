import test from 'node:test';
import assert from 'node:assert/strict';
import type { AdItem } from '../types/models';
import {
  isAdWithinSchedule,
  isValidAdScheduleRange,
  resolvePageKey,
  selectUnderHeaderAd,
  UNDER_HEADER_AD_LOGO,
} from './adSchedule';

function makeAd(overrides: Partial<AdItem> = {}): AdItem {
  return {
    id: 'ad-1',
    title: 'Promo Under Header',
    adType: 'poster',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/banner.png',
    targetUrl: 'https://carikerjaan.web.id',
    placementPages: ['all'],
    deliveryMode: 'under_header',
    priority: 1,
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

test('UNDER_HEADER_AD_LOGO points to attached gray PNG asset', () => {
  assert.equal(UNDER_HEADER_AD_LOGO, '/assets/aistudio/20261212_034609_e33871de.png');
});

test('isAdWithinSchedule enforces isActive and startAt/endAt window', () => {
  const now = new Date('2026-12-15T12:00:00.000Z');
  assert.equal(isAdWithinSchedule(makeAd({ isActive: false }), now), false);
  assert.equal(
    isAdWithinSchedule(makeAd({ startAt: '2026-12-16T00:00:00.000Z' }), now),
    false
  );
  assert.equal(
    isAdWithinSchedule(makeAd({ endAt: '2026-12-14T23:59:59.000Z' }), now),
    false
  );
  assert.equal(
    isAdWithinSchedule(
      makeAd({
        startAt: '2026-12-10T00:00:00.000Z',
        endAt: '2026-12-20T00:00:00.000Z',
      }),
      now
    ),
    true
  );
});

test('isValidAdScheduleRange rejects endAt earlier than startAt', () => {
  assert.equal(
    isValidAdScheduleRange('2026-12-20T10:00', '2026-12-19T10:00'),
    false
  );
  assert.equal(
    isValidAdScheduleRange('2026-12-19T10:00', '2026-12-20T10:00'),
    true
  );
  assert.equal(isValidAdScheduleRange('2026-12-19T10:00', ''), true);
});

test('selectUnderHeaderAd selects highest priority scheduled ad for current route and suppresses admin/auth paths', () => {
  const now = new Date('2026-12-15T12:00:00.000Z');
  const ads: AdItem[] = [
    makeAd({ id: 'inline', deliveryMode: 'inline_top', priority: 0 }),
    makeAd({ id: 'low-prio', priority: 5, placementPages: ['all'] }),
    makeAd({ id: 'jobs-only', priority: 1, placementPages: ['jobs'] }),
    makeAd({ id: 'home-high', priority: 2, placementPages: ['home'] }),
    makeAd({
      id: 'expired',
      priority: 0,
      placementPages: ['all'],
      endAt: '2026-12-01T00:00:00.000Z',
    }),
  ];

  assert.equal(selectUnderHeaderAd(ads, '/lowongan', [], now)?.id, 'jobs-only');
  assert.equal(selectUnderHeaderAd(ads, '/', [], now)?.id, 'home-high');
  assert.equal(selectUnderHeaderAd(ads, '/', ['home-high'], now)?.id, 'low-prio');
  assert.equal(selectUnderHeaderAd(ads, '/admin', [], now), null);
  assert.equal(selectUnderHeaderAd(ads, '/login', [], now), null);
  assert.equal(selectUnderHeaderAd(ads, '/dashboard/pencari-kerja', [], now), null);
  assert.equal(resolvePageKey('/lowongan/staff-it'), 'job_detail');
});
