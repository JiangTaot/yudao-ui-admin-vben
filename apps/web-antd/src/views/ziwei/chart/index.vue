<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { ACTION_ICON, TableAction, useVbenVxeGrid } from '#/adapter/vxe-table';
import { deleteChart, getChartPage } from '#/api/ziwei/chart';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const { push } = useRouter();

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

/** 刷新表格 */
function handleRefresh() {
  gridApi.query();
}

/** 创建排盘 */
function handleCreate() {
  formModalApi.setData(null).open();
}

/** 删除排盘 */
async function handleDelete(row: ZiweiChartApi.ChartRespVO) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', ['命盘']),
    duration: 0,
  });
  try {
    await deleteChart(row.id!);
    hideLoading();
    message.success($t('ui.actionMessage.deleteSuccess', ['命盘']));
    handleRefresh();
  } catch {
    hideLoading();
  }
}

/** 查看排盘详情 */
function handleDetail(row: ZiweiChartApi.ChartRespVO) {
  push({ name: 'ZiweiChartDetail', params: { id: row.id } });
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
  },
  gridOptions: {
    columns: useGridColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues) => {
          return await getChartPage({
            pageNo: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'id',
      isHover: true,
    },
    toolbarConfig: {
      refresh: true,
      search: true,
    },
  } as VxeTableGridOptions<ZiweiChartApi.ChartRespVO>,
});
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="handleRefresh" />
    <Grid>
      <template #toolbar-tools>
        <TableAction
          :actions="[
            {
              label: $t('ui.actionTitle.create', ['排盘']),
              type: 'primary',
              icon: ACTION_ICON.ADD,
              onClick: handleCreate,
            },
          ]"
        />
      </template>
      <template #gender="{ row }">
        {{ row.gender === 1 ? '男' : '女' }}
      </template>
      <template #birthTime="{ row }">
        <Button type="link" @click="handleDetail(row)">
          {{ row.solarYear }}年{{ row.solarMonth }}月{{ row.solarDay }}日
          {{ String(row.solarHour).padStart(2, '0') }}:{{
            String(row.solarMinute).padStart(2, '0')
          }}
        </Button>
      </template>
      <template #actions="{ row }">
        <TableAction
          :actions="[
            {
              label: '详情',
              type: 'link',
              icon: ACTION_ICON.VIEW,
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.delete'),
              type: 'link',
              danger: true,
              icon: ACTION_ICON.DELETE,
              popConfirm: {
                title: $t('ui.actionMessage.deleteConfirm', ['命盘']),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
  </Page>
</template>
