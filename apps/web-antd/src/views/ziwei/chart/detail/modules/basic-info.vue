<script setup lang="ts">
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { Card } from 'ant-design-vue';

import { useDescription } from '#/components/description';

const props = defineProps<{
  chart: ZiweiChartApi.ChartRespVO;
}>();

const [Descriptions] = useDescription({
  bordered: false,
  column: 3,
  schema: [
    {
      field: 'gender',
      label: '性别',
      render: () => (props.chart.gender === 1 ? '男' : '女'),
    },
    {
      field: 'birthTime',
      label: '出生时间',
      render: () =>
        `${props.chart.solarYear}年${props.chart.solarMonth}月${props.chart.solarDay}日 ${String(props.chart.solarHour).padStart(2, '0')}:${String(props.chart.solarMinute).padStart(2, '0')}`,
    },
    {
      field: 'birthPlace',
      label: '出生地点',
    },
    {
      field: 'yearPillar',
      label: '年柱',
    },
    {
      field: 'monthPillar',
      label: '月柱',
    },
    {
      field: 'dayPillar',
      label: '日柱',
    },
    {
      field: 'hourPillar',
      label: '时柱',
    },
    {
      field: 'mingGong',
      label: '命宫',
    },
    {
      field: 'shenGong',
      label: '身宫',
    },
    {
      field: 'wuxingJu',
      label: '五行局',
    },
  ],
});
</script>

<template>
  <Card title="基本信息" :bordered="false">
    <Descriptions :data="chart" />
  </Card>
</template>
