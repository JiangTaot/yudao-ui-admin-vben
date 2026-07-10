<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { ZiweiRagApi } from '#/api/ziwei/rag';

import { ref } from 'vue';

import { Page, useVbenForm, useVbenModal } from '@vben/common-ui';

import { Button, message, Upload } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteRagDocument,
  getRagDocumentPage,
  uploadRagDocument,
} from '#/api/ziwei/rag';
import { $t } from '#/locales';

import { useGridColumns, useGridFormSchema, useUploadFormSchema } from './data';

// ========== 上传表单 ==========
const [UploadForm, uploadFormApi] = useVbenForm({
  schema: useUploadFormSchema(),
  showDefaultActions: false,
});

const uploadFile = ref<File | null>(null);
const uploadLoading = ref(false);

const [UploadModal, uploadModalApi] = useVbenModal({
  title: '上传古籍',
  class: 'w-[480px]',
  onConfirm: async () => {
    const { valid } = await uploadFormApi.validate();
    if (!valid) return;
    if (!uploadFile.value) {
      message.warning('请选择文件');
      return;
    }
    uploadLoading.value = true;
    try {
      const formValues = uploadFormApi.form.values as {
        bookAuthor?: string;
        bookTitle: string;
      };
      await uploadRagDocument({
        bookAuthor: formValues.bookAuthor,
        bookTitle: formValues.bookTitle,
        file: uploadFile.value,
      });
      message.success('上传成功');
      uploadModalApi.close();
      handleRefresh();
    } catch {
      // error handled by interceptor
    } finally {
      uploadLoading.value = false;
    }
  },
  onOpenChange: (open) => {
    if (!open) {
      uploadFile.value = null;
      uploadFormApi.resetForm();
    }
  },
});

function handleFileChange(info: { file: { originFileObj?: File } }) {
  if (info.file.originFileObj) {
    uploadFile.value = info.file.originFileObj;
  }
}

// ========== 列表表格 ==========
function handleRefresh() {
  gridApi.query();
}

async function handleDelete(row: ZiweiRagApi.DocumentVO) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', ['古籍']),
    duration: 0,
  });
  try {
    await deleteRagDocument(row.id!);
    hideLoading();
    message.success($t('ui.actionMessage.deleteSuccess', ['古籍']));
    handleRefresh();
  } catch {
    hideLoading();
  }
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
          return await getRagDocumentPage({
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
  } as VxeTableGridOptions<ZiweiRagApi.DocumentVO>,
});
</script>

<template>
  <Page auto-content-height>
    <UploadModal>
      <template #title> 上传古籍 PDF </template>
      <div class="flex flex-col gap-4">
        <UploadForm />
        <div>
          <div class="mb-1 text-sm text-gray-600">选择文件</div>
          <Upload
            :before-upload="() => false"
            :max-count="1"
            accept=".pdf,.txt,.md,.doc,.docx"
            @change="handleFileChange"
          >
            <Button>
              <template #icon>
                <span class="i-lucide:upload mr-1"></span>
              </template>
              选择文件
            </Button>
          </Upload>
          <div v-if="uploadFile" class="mt-1 text-xs text-gray-500">
            已选择：{{ uploadFile.name }} ({{
              (uploadFile.size / 1024 / 1024).toFixed(1)
            }}
            MB)
          </div>
        </div>
      </div>
    </UploadModal>

    <Grid>
      <template #toolbar-tools>
        <Button type="primary" @click="uploadModalApi.open()">
          <template #icon>
            <span class="i-lucide:upload mr-1"></span>
          </template>
          上传古籍
        </Button>
      </template>

      <template #actions="{ row }">
        <Button type="link" danger @click="handleDelete(row)">
          {{ $t('common.delete') }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
