import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

/** 上传表单 */
export function useUploadFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'bookTitle',
      label: '书名',
      component: 'Input',
      rules: 'required',
      componentProps: {
        placeholder: '如：紫微斗数全集',
      },
    },
    {
      fieldName: 'bookAuthor',
      label: '作者',
      component: 'Input',
      componentProps: {
        placeholder: '如：陈抟',
      },
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'bookTitle',
      label: '书名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入书名关键词',
        allowClear: true,
      },
    },
  ];
}

/** 列表的字段 */
export function useGridColumns(): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'id',
      title: '编号',
      minWidth: 70,
    },
    {
      field: 'bookTitle',
      title: '书名',
      minWidth: 160,
    },
    {
      field: 'bookAuthor',
      title: '作者',
      minWidth: 100,
    },
    {
      field: 'fileName',
      title: '文件名',
      minWidth: 200,
    },
    {
      field: 'fileSize',
      title: '文件大小',
      minWidth: 100,
      formatter: 'formatFileSize',
    },
    {
      field: 'segmentCount',
      title: '切分段数',
      minWidth: 80,
    },
    {
      field: 'createTime',
      title: '上传时间',
      formatter: 'formatDateTime',
      minWidth: 160,
    },
    {
      title: '操作',
      width: 100,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
