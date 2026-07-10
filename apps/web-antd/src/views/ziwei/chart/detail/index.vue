<script setup lang="ts">
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { useTabs } from '@vben/hooks';

import { getChart } from '#/api/ziwei/chart';
import { TableAction } from '#/components/table-action';

import AiInterpret from './modules/ai-interpret.vue';
import BasicInfo from './modules/basic-info.vue';
import ChartPatterns from './modules/chart-patterns.vue';
import Daxian from './modules/daxian.vue';
import NatalSihua from './modules/natal-sihua.vue';
import Palaces from './modules/palaces.vue';

const route = useRoute();
const router = useRouter();
const tabs = useTabs();

const loading = ref(false);
const chart = ref<ZiweiChartApi.ChartRespVO>({} as ZiweiChartApi.ChartRespVO);

async function loadChartDetail() {
  loading.value = true;
  try {
    chart.value = await getChart(Number(route.params.id));
  } finally {
    loading.value = false;
  }
}

function handleBack() {
  tabs.closeCurrentTab();
  router.push({ name: 'ZiweiCenter' });
}

onMounted(() => {
  loadChartDetail();
});
</script>

<template>
  <Page auto-content-height title="紫微斗数排盘" :loading="loading">
    <template #extra>
      <TableAction
        :actions="[
          {
            label: '返回',
            type: 'default',
            icon: 'lucide:arrow-left',
            onClick: handleBack,
          },
        ]"
      />
    </template>

    <BasicInfo :chart="chart" />

    <div class="detail-layout">
      <!-- 左侧：命盘卡片 -->
      <div class="detail-left">
        <Palaces
          :chart-id="chart.id"
          :palaces="chart.palaces"
          :ming-gong="chart.mingGong"
          :shen-gong="chart.shenGong"
          :wuxing-ju="chart.wuxingJu"
          :year-pillar="chart.yearPillar"
          :month-pillar="chart.monthPillar"
          :day-pillar="chart.dayPillar"
          :hour-pillar="chart.hourPillar"
        />

        <div class="mt-4">
          <NatalSihua :natal-sihua="chart.natalSihua" />
        </div>

        <div class="mt-4">
          <Daxian :daxians="chart.daxians" />
        </div>

        <div class="mt-4">
          <ChartPatterns
            :patterns="chart.patterns"
            :pattern-details="chart.patternDetails"
          />
        </div>
      </div>

      <!-- 右侧：AI 解析 -->
      <div v-if="chart.id" class="detail-right">
        <AiInterpret :chart-id="chart.id" />
      </div>
    </div>
  </Page>
</template>

<style scoped>
.detail-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-top: 16px;
}

.detail-left {
  flex: 1;
  min-width: 0;
}

.detail-right {
  position: sticky;
  top: 16px;
  flex-shrink: 0;
  width: 460px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
}
</style>
