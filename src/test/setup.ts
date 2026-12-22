import { enableAutoUnmount } from '@vue/test-utils';
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { DEFAULT_LOCALE, i18n } from '@/i18n';
import { FakeEventSource, installFakeEventSource } from './fake-event-source';
import { stubMatchMedia } from './match-media';
import { resetToastHost } from '@/components/ui/use-toast';
import { takeUnmatchedRequests } from './mock-api';

/**
 * BroadcastChannel reaches every test file in this process. Each file gets its own channel names,
 * and its channels close afterwards.
 */
const openChannels: BroadcastChannel[] = [];
const channelScope = crypto.randomUUID();
const NativeBroadcastChannel = globalThis.BroadcastChannel;
globalThis.BroadcastChannel = class extends NativeBroadcastChannel {
  constructor(name: string) {
    super(`${channelScope}:${name}`);
    openChannels.push(this);
  }
};

beforeEach(() => {
  installFakeEventSource(); // jsdom has no EventSource; pages with a live feed open one on mount
  stubMatchMedia();
  // A strong device by default, so that low-power `auto` stays off unless a spec passes weak hints.
  Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8, configurable: true });
  Object.defineProperty(navigator, 'deviceMemory', { value: 8, configurable: true });
  Element.prototype.scrollIntoView = vi.fn(); // jsdom has none; Reka lists scroll the highlighted item into view
  vi.stubGlobal('scrollTo', vi.fn()); // jsdom does not implement it; the router scrolls on every navigation
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  ); // Reka UI poppers watch their content size
});

afterEach(() => {
  openChannels.splice(0).forEach((channel) => channel.close());
  const unmatched = takeUnmatchedRequests();
  resetToastHost(); // rendered outside any app, so the auto-unmount does not reach it
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.accent;
  delete document.documentElement.dataset.lowPower;
  document.documentElement.style.colorScheme = '';
  document.documentElement.lang = '';
  i18n.global.locale.value = DEFAULT_LOCALE;
  document.body.innerHTML = '';
  expect(unmatched, 'requests without a mockApi route').toEqual([]);
  // The auto-unmount hook (registered below) runs first, so a stream still open here leaked past its page.
  const openStreams = FakeEventSource.instances.filter((source) => !source.closed);
  expect(
    openStreams.map((source) => source.url),
    'event streams left open after unmount',
  ).toEqual([]);
});

// Registered last so it runs first (after-hooks run in stack order): mounted apps stop their timers and streams.
enableAutoUnmount(afterEach);
