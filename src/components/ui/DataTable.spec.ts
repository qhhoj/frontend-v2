import { expect, it } from 'vitest';
import { stubMatchMedia } from '@/test/match-media';
import { mountComponent } from '@/test/mount';
import DataTable from './DataTable.vue';

const props = {
  columns: [{ key: 'name', label: 'Tên', primary: true }],
  rows: [],
  rowKey: () => '',
  label: 'Danh sách',
  loading: true,
};

it('draws one skeleton while loading: cards on a phone, a table elsewhere', () => {
  const media = stubMatchMedia();
  expect(mountComponent(DataTable, { props }).findAll('table, ul')).toHaveLength(1);
  media.setQuery('(max-width: 639.98px)', true);
  const phone = mountComponent(DataTable, { props });
  expect(phone.find('ul').exists()).toBe(true);
  expect(phone.find('table').exists()).toBe(false);
});
