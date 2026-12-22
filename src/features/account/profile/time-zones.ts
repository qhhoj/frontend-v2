const ZERO_OFFSET_NAMES: ReadonlySet<string> = new Set(['GMT', 'GMT+0']);

/**
 * `UTC+7`, `UTC+5:30`, `UTC-4`, `UTC` for `zone` at `at` (daylight saving moves it). Throws
 * RangeError for an unknown zone.
 */
export function utcOffsetLabel(zone: string, at: Date): string {
  const offset = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' })
    .formatToParts(at)
    .find((part) => part.type === 'timeZoneName')?.value;
  // ICU writes zero offsets as `GMT` or `GMT+0`; the label says `UTC` either way.
  if (offset === undefined || ZERO_OFFSET_NAMES.has(offset)) return 'UTC';
  return offset.replace('GMT', 'UTC');
}

function optionLabel(zone: string, at: Date): string {
  try {
    return `${zone} (${utcOffsetLabel(zone, at)})`;
  } catch {
    return zone; // a stored name this browser cannot resolve
  }
}

export interface TimeZoneOption {
  value: string;
  label: string;
}

/**
 * `pinned` zones and the stored one are added by name, because `Intl` may list only an alias such
 * as `Asia/Saigon`. Every zone appears once.
 */
export function timeZoneOptions(
  current: string,
  at: Date,
  pinned: readonly string[] = [],
): TimeZoneOption[] {
  const listed = Intl.supportedValuesOf('timeZone');
  const head = [...pinned, current].filter((zone, index, all) => all.indexOf(zone) === index);
  const zones = [...head, ...listed.filter((zone) => !head.includes(zone))];
  return zones.map((zone) => ({ value: zone, label: optionLabel(zone, at) }));
}
