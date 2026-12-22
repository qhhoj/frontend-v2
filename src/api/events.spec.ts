import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';
import type { EffectScope } from 'vue';
import { FakeEventSource } from '@/test/fake-event-source';
import { RETRY_DELAYS_MS, useLiveStream } from './events';

let scope: EffectScope;
beforeEach(() => {
  vi.useFakeTimers();
  scope = effectScope();
});
afterEach(() => {
  scope.stop();
  vi.useRealTimers();
});

const openStream = () => scope.run(() => useLiveStream({ route: '/events/user' }, { frames: {} }))!;
const latest = () => FakeEventSource.instances.at(-1)!;

it('gives up at once on a stream the server never opened', () => {
  const stream = openStream();
  latest().fail();
  expect(stream.paused.value).toBe(true);
});

it('keeps trying after a refused reopen when the stream had been open', () => {
  const stream = openStream();
  latest().emit('open', '');
  latest().fail(true);
  vi.advanceTimersByTime(RETRY_DELAYS_MS[0]!);
  latest().fail();
  expect(stream.paused.value).toBe(false);
  vi.advanceTimersByTime(RETRY_DELAYS_MS[1]!);
  expect(FakeEventSource.instances).toHaveLength(3);
  latest().emit('open', '');
  expect(stream.paused.value).toBe(false);
});

it('gives up once every retry of an opened stream was refused', () => {
  const stream = openStream();
  latest().emit('open', '');
  for (const delay of RETRY_DELAYS_MS) {
    latest().fail();
    vi.advanceTimersByTime(delay);
  }
  expect(stream.paused.value).toBe(false);
  latest().fail();
  expect(stream.paused.value).toBe(true);
});
