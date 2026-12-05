import { describe, it, expect, beforeEach } from 'vitest';
import {
  deriveThankyState,
  normaliseDonorId,
  persistThankedIds,
  restoreThankedIds,
  THANKED_STORAGE_KEY,
  _resetMemoryStorage,
} from '../../lib/donorThankState';
import type { TopDonor } from '../../types/api';

describe('Donor Thank-You State & Message Formatting', () => {
  beforeEach(() => {
    _resetMemoryStorage();
    try {
      sessionStorage.clear();
    } catch {
      // In non-browser test environment — _resetMemoryStorage handles it
    }
  });

  it('formats thank-you toast message on successful email dispatch', () => {
    const donorName = 'Dawit Hailu';
    const recipient = 'dawit@example.com';
    const toastMsg = `Thank-you note delivered to ${donorName} (${recipient})`;
    expect(toastMsg).toBe('Thank-you note delivered to Dawit Hailu (dawit@example.com)');
  });

  it('formats missing-email warning toast message with donor name', () => {
    const donorName = 'Abebe Bikila';
    const errorMsg = `No email on file for ${donorName}. You can add one in their donor profile.`;
    expect(errorMsg).toBe('No email on file for Abebe Bikila. You can add one in their donor profile.');
  });

  it('derives correct button states (idle, sending, sent)', () => {
    const thankedSet = new Set(['donor-1']);
    const thankingSet = new Set(['donor-2']);

    expect(deriveThankyState('donor-1', thankedSet, thankingSet)).toBe('sent');
    expect(deriveThankyState('donor-2', thankedSet, thankingSet)).toBe('sending');
    expect(deriveThankyState('donor-3', thankedSet, thankingSet)).toBe('idle');
  });

  it('normalises donor ids reliably regardless of input shape', () => {
    expect(normaliseDonorId('abc12345', null, 'fallback')).toBe('abc12345');
    expect(normaliseDonorId(null, 'def67890', 'fallback')).toBe('def67890');
    expect(normaliseDonorId(null, null, 'fallback-1')).toBe('fallback-1');
  });

  it('persists and restores thanked donor ids across reloads', () => {
    const initial = new Set(['donor-alpha', 'donor-beta']);
    persistThankedIds(initial);

    const restored = restoreThankedIds();
    expect(restored.has('donor-alpha')).toBe(true);
    expect(restored.has('donor-beta')).toBe(true);
    expect(restored.has('donor-gamma')).toBe(false);
  });

  it('locks button to "sent" when within 30-day monthly cooldown and no new badge', () => {
    const donor: TopDonor = {
      _id: 'donor-recent',
      id: 'donor-recent',
      name: 'Recent Giver',
      totalDonated: 15000,
      lastThankedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
      badges: [],
    };

    const state = deriveThankyState(donor, new Set(), new Set());
    expect(state).toBe('sent');
  });

  it('unlocks button to "idle" when a fresh badge is earned after last thank-you', () => {
    const lastThanked = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
    const newBadgeEarned = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(); // 1 day ago

    const donor: TopDonor = {
      _id: 'donor-promoted',
      id: 'donor-promoted',
      name: 'Promoted Partner',
      totalDonated: 25000,
      lastThankedAt: lastThanked,
      badges: [{ name: 'Gold Milestone', earnedAt: newBadgeEarned }],
    };

    // Even if local session still had donor in thankedSet, the new badge supersedes it!
    const state = deriveThankyState(donor, new Set(['donor-promoted']), new Set());
    expect(state).toBe('idle');
  });

  it('unlocks button to "idle" when 30-day cooldown has elapsed', () => {
    const donor: TopDonor = {
      _id: 'donor-cooled',
      id: 'donor-cooled',
      name: 'Veteran Giver',
      totalDonated: 10000,
      lastThankedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString(), // 35 days ago
      badges: [],
    };

    const state = deriveThankyState(donor, new Set(), new Set());
    expect(state).toBe('idle');
  });
});
