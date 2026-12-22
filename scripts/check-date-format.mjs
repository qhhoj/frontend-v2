// Fails `npm run lint` on a date formatter call outside src/lib/format-date.ts. Fix: use
// `formatDate` or `formatClock`.
// Scans src/, or the directory given as the one argument.
import { dateFormatOffences } from './date-format-calls.mjs';

const root = process.argv[2] ?? new URL('../src/', import.meta.url).pathname;
const offences = dateFormatOffences(root);
if (offences.length) {
  console.error(
    `Date and time formatters outside src/lib/format-date.ts (use formatDate(date, 'short' | 'date' | 'datetime', locale) or formatClock):\n${offences.join('\n')}`,
  );
  process.exit(1);
}
