import { expect, it } from 'vitest';
import { isHttpUrl } from './ticket-draft';
import { parseUsernames } from './ticket-filters';

it.each([
  ['https://qhhoj.com/problems/aplusb?x=1#y', true],
  ['http://1.2.3.4:8080/a', true],
  ['ftp://qhhoj.com', false],
  ['https://name:secret@qhhoj.com', false],
  ['https://localhost', false],
  ['qhhoj.com', false],
  ['', false],
  [`https://qhhoj.com/${'a'.repeat(200)}`, false],
])('takes %s as a web link: %s', (text, expected) => expect(isHttpUrl(text)).toBe(expected));

it('reads usernames once each, up to the limit asked for', () => {
  expect(parseUsernames('a, b  a,c')).toEqual(['a', 'b', 'c']);
  expect(parseUsernames('a b c', 2)).toEqual(['a', 'b']);
});
