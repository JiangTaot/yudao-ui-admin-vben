<script setup lang="ts">
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { Card, Table } from 'ant-design-vue';

defineProps<{
  daxians: ZiweiChartApi.DaxianVO[];
}>();

const columns = [
  {
    title: '起始年龄',
    dataIndex: 'ageStart',
    key: 'ageStart',
    width: 120,
  },
  {
    title: '结束年龄',
    dataIndex: 'ageEnd',
    key: 'ageEnd',
    width: 120,
  },
  {
    title: '对应宫位',
    dataIndex: 'palaceName',
    key: 'palaceName',
    width: 200,
  },
  {
    title: '方向',
    dataIndex: 'direction',
    key: 'direction',
    width: 120,
  },
];
</script>

<template>
  <Card title="大限" :bordered="false">
    <Table
      :data-source="daxians"
      :columns="columns"
      :pagination="false"
      row-key="ageStart"
      size="small"
      :bordered="true"
    />
  </Card>
</template>
