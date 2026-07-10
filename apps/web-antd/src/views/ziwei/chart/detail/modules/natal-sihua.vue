<script setup lang="ts">
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { h } from 'vue';

import { Card, Tag } from 'ant-design-vue';

import { useDescription } from '#/components/description';

const props = defineProps<{
  natalSihua: ZiweiChartApi.NatalSihuaVO;
}>();

const SIHUA_COLORS: Record<string, string> = {
  禄: 'green',
  权: 'red',
  科: 'blue',
  忌: '#666',
};

function renderSihuaStar(
  star: null | undefined | ZiweiChartApi.StarVO,
  sihuaKey: string,
) {
  if (!star) {
    return '-';
  }
  return h(Tag, { color: SIHUA_COLORS[sihuaKey] }, () => star.starName);
}

const [Descriptions] = useDescription({
  bordered: false,
  column: 4,
  schema: [
    {
      field: 'huaLu',
      label: '化禄',
      render: () => renderSihuaStar(props.natalSihua?.huaLu, '禄'),
    },
    {
      field: 'huaQuan',
      label: '化权',
      render: () => renderSihuaStar(props.natalSihua?.huaQuan, '权'),
    },
    {
      field: 'huaKe',
      label: '化科',
      render: () => renderSihuaStar(props.natalSihua?.huaKe, '科'),
    },
    {
      field: 'huaJi',
      label: '化忌',
      render: () => renderSihuaStar(props.natalSihua?.huaJi, '忌'),
    },
  ],
});
</script>

<template>
  <Card title="四化" :bordered="false">
    <Descriptions v-if="natalSihua" :data="natalSihua" />
  </Card>
</template>
