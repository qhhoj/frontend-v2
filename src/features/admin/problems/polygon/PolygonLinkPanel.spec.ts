import { flushPromises } from '@vue/test-utils';
import { expect, it } from 'vitest';
import type { PolygonLinkState } from '@/api/types/polygon';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { mockApi, ok } from '@/test/mock-api';
import { mountTab } from '@/test/mount-tab';
import PolygonLinkBanner from './PolygonLinkBanner.vue';
import PolygonLinkPanel from './PolygonLinkPanel.vue';

const linkState = {
  link: {
    name: 'path',
    problemId: 1,
    owner: 'thayhung',
    revision: 1,
    packageId: 1,
    options: {
      mainStatementLanguage: null,
      statementLanguages: [],
      tutorialLanguage: null,
      ignoreZeroPointBatches: false,
      ignoreZeroPointCases: false,
      appendMainSolution: false,
      importTutorial: true,
      maxCases: 300,
    },
    autoSync: false,
    lastSyncAt: null,
    lastSyncResult: null,
    lastSyncErrorCode: null,
    lastSyncErrorParams: null,
  },
  latestPackage: null,
  runningJobId: null,
} as unknown as PolygonLinkState;

it('still follows a started sync after the panel was left and opened again', async () => {
  mockApi({
    'GET /problems/hcmus41c/polygon': ok(linkState),
    'POST /problems/hcmus41c/polygon/sync': ok({ jobId: 'job1' }),
    'GET /problems/imports/job1': ok({ id: 'job1', state: 'active', result: null }),
  });
  const { wrapper, router } = await mountTab(PolygonLinkPanel, { code: 'hcmus41c' });
  const kind = () => wrapper.findComponent(PolygonLinkBanner).props('kind');
  wrapper.findComponent(ConfirmDialog).vm.$emit('confirm');
  await flushPromises();
  expect(kind()).toBe('running');

  await router.push('/away/hcmus41c');
  await router.push('/problems/hcmus41c');
  await flushPromises();
  expect(kind()).toBe('running');
});
