import test from 'node:test';
import assert from 'node:assert/strict';
import type { AdItem } from '../types/models';
import {
  SCROLL_DISPLAY_IDENTITY_LOGO,
  SCROLL_DISPLAY_LABEL,
  isAdWithinSchedule,
  isDarkHexColor,
  isScrollDisplayMode,
  isValidAdScheduleRange,
  resolvePageKey,
  sanitizeAdBackgroundColor,
  selectInArticleScrollAd,
  selectScrollDisplayAd,
  splitHtmlAtParagraph,
} from './adSchedule';

function makeAd(overrides: Partial<AdItem> = {}): AdItem {
  return {
    id: 'ad-1',
    title: 'Promo Scroll Display',
    adType: 'poster',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/banner.png',
    targetUrl: 'https://carikerjaan.web.id',
    backgroundColor: '#F3F6FA',
    placementPages: ['all'],
    deliveryMode: 'scroll_display',
    priority: 1,
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

test('SCROLL_DISPLAY_IDENTITY_LOGO and label match user specification', () => {
  assert.equal(SCROLL_DISPLAY_IDENTITY_LOGO, '/assets/aistudio/20261212_034609_e33871de.png');
  assert.equal(SCROLL_DISPLAY_LABEL, 'Iklan — Scroll ke bawah untuk melanjutkan');
});

test('isScrollDisplayMode recognizes scroll_display and legacy under_header', () => {
  assert.equal(isScrollDisplayMode('scroll_display'), true);
  assert.equal(isScrollDisplayMode('under_header'), true);
  assert.equal(isScrollDisplayMode('inline_top'), false);
  assert.equal(isScrollDisplayMode('inline_bottom'), false);
  assert.equal(isScrollDisplayMode('popup_before_nav'), false);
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

test('sanitizeAdBackgroundColor and isDarkHexColor validate hex and contrast', () => {
  assert.equal(sanitizeAdBackgroundColor('#082b65'), '#082B65');
  assert.equal(sanitizeAdBackgroundColor('javascript:alert(1)'), '#F3F6FA');
  assert.equal(isDarkHexColor('#082B65'), true);
  assert.equal(isDarkHexColor('#FFFFFF'), false);
});

test('selectScrollDisplayAd selects highest priority active ad and suppresses admin/auth paths', () => {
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

  assert.equal(selectScrollDisplayAd(ads, '/lowongan', [], now)?.id, 'jobs-only');
  assert.equal(selectScrollDisplayAd(ads, '/', [], now)?.id, 'home-high');
  assert.equal(selectScrollDisplayAd(ads, '/', ['home-high'], now)?.id, 'low-prio');
  assert.equal(selectScrollDisplayAd(ads, '/admin', [], now), null);
  assert.equal(selectScrollDisplayAd(ads, '/login', [], now), null);
  assert.equal(selectScrollDisplayAd(ads, '/dashboard/pencari-kerja', [], now), null);
  assert.equal(resolvePageKey('/lowongan/staff-it'), 'job_detail');
});

test('selectInArticleScrollAd selects active scroll display ad for articles and carikabar', () => {
  const now = new Date('2026-12-15T12:00:00.000Z');
  const ads: AdItem[] = [
    makeAd({ id: 'art-1', priority: 1, placementPages: ['articles'] }),
    makeAd({ id: 'all-2', priority: 3, placementPages: ['all'] }),
  ];

  assert.equal(selectInArticleScrollAd(ads, 'articles', [], now)?.id, 'art-1');
  assert.equal(selectInArticleScrollAd(ads, 'carikabar', [], now)?.id, 'all-2');
});

test('splitHtmlAtParagraph splits HTML cleanly after requested paragraph when enough paragraphs exist', () => {
  assert.equal(splitHtmlAtParagraph('<p>Hanya satu paragraf.</p>', 2), null);

  const twoParas = '<p>Paragraf satu.</p><p>Paragraf dua.</p>';
  const splitTwo = splitHtmlAtParagraph(twoParas, 2);
  assert.ok(splitTwo);
  assert.equal(splitTwo.before, '<p>Paragraf satu.</p>');
  assert.equal(splitTwo.after, '<p>Paragraf dua.</p>');

  const fourParas = '<p>Satu.</p><p>Dua.</p><p>Tiga.</p><p>Empat.</p>';
  const splitFour = splitHtmlAtParagraph(fourParas, 2);
  assert.ok(splitFour);
  assert.equal(splitFour.before, '<p>Satu.</p><p>Dua.</p>');
  assert.equal(splitFour.after, '<p>Tiga.</p><p>Empat.</p>');
});
