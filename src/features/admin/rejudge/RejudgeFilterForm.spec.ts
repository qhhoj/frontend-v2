import { describe, expect, it } from 'vitest';
import { mountComponent } from '@/test/mount';
import RejudgeFilterForm from './RejudgeFilterForm.vue';
import { emptyRejudgeFilter } from './rejudge-filter';

describe('RejudgeFilterForm', () => {
  it('never offers rejected submissions, which a batch leaves alone', async () => {
    const filter = emptyRejudgeFilter();
    const wrapper = mountComponent(RejudgeFilterForm, {
      props: { filter, languages: [], errors: {} },
    });
    const press = (label: string) =>
      wrapper
        .findAll('button')
        .find((button) => button.text() === label)!
        .trigger('click');
    await press('Mọi bài chưa AC');
    expect(filter.results).toContain('WA');
    expect(filter.results).not.toContain('AC');
    expect(filter.results).not.toContain('RJ');
    expect(wrapper.findAll('button').map((button) => button.text().slice(0, 2))).not.toContain(
      'RJ',
    );
  });
});
