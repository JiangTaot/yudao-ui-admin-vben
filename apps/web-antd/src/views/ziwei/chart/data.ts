import type { VbenFormSchema } from '#/adapter/form';
import type { VxeTableGridOptions } from '#/adapter/vxe-table';

import { getRangePickerDefaultProps } from '#/utils';

/** 时辰选项（0-23 小时 -> 时辰名称） */
const HOUR_OPTIONS = [
  { label: '子时 (0:00-1:00)', value: 0 },
  { label: '丑时 (1:00-3:00)', value: 1 },
  { label: '寅时 (3:00-5:00)', value: 3 },
  { label: '卯时 (5:00-7:00)', value: 5 },
  { label: '辰时 (7:00-9:00)', value: 7 },
  { label: '巳时 (9:00-11:00)', value: 9 },
  { label: '午时 (11:00-13:00)', value: 11 },
  { label: '未时 (13:00-15:00)', value: 13 },
  { label: '申时 (15:00-17:00)', value: 15 },
  { label: '酉时 (17:00-19:00)', value: 17 },
  { label: '戌时 (19:00-21:00)', value: 19 },
  { label: '亥时 (21:00-23:00)', value: 21 },
];

/** 新增/修改的表单 */
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'solarYear',
      label: '出生年份',
      component: 'InputNumber',
      rules: 'required',
      componentProps: {
        min: 1900,
        max: 2100,
        placeholder: '请输入出生年份',
        class: '!w-full',
      },
    },
    {
      fieldName: 'solarMonth',
      label: '出生月份',
      component: 'InputNumber',
      rules: 'required',
      componentProps: {
        min: 1,
        max: 12,
        placeholder: '请输入出生月份',
        class: '!w-full',
      },
    },
    {
      fieldName: 'solarDay',
      label: '出生日',
      component: 'InputNumber',
      rules: 'required',
      componentProps: {
        min: 1,
        max: 31,
        placeholder: '请输入出生日',
        class: '!w-full',
      },
    },
    {
      fieldName: 'solarHour',
      label: '出生时辰',
      component: 'Select',
      rules: 'required',
      componentProps: {
        options: HOUR_OPTIONS,
        placeholder: '请选择出生时辰',
      },
    },
    {
      fieldName: 'solarMinute',
      label: '出生分钟',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        max: 59,
        placeholder: '请输入分钟',
        class: '!w-full',
      },
      defaultValue: 0,
    },
    {
      fieldName: 'gender',
      label: '性别',
      component: 'RadioGroup',
      rules: 'required',
      componentProps: {
        options: [
          { label: '男', value: 1 },
          { label: '女', value: 0 },
        ],
        optionType: 'button',
        buttonStyle: 'solid',
      },
      defaultValue: 1,
    },
    {
      fieldName: 'birthPlace',
      label: '出生地点',
      component: 'Input',
      componentProps: {
        placeholder: '请输入出生地点，如：北京',
      },
    },
    {
      fieldName: 'isDst',
      label: '是否夏令时',
      component: 'RadioGroup',
      componentProps: {
        options: [
          { label: '否', value: false },
          { label: '是', value: true },
        ],
        optionType: 'button',
        buttonStyle: 'solid',
      },
      defaultValue: false,
    },
    {
      fieldName: 'userId',
      label: '用户ID',
      component: 'InputNumber',
      componentProps: {
        placeholder: '留空表示为当前用户',
        class: '!w-full',
      },
    },
  ];
}

/** 列表的搜索表单 */
export function useGridFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'userId',
      label: '用户ID',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入用户ID',
        allowClear: true,
        class: '!w-full',
      },
    },
    {
      fieldName: 'gender',
      label: '性别',
      component: 'Select',
      componentProps: {
        options: [
          { label: '男', value: 1 },
          { label: '女', value: 0 },
        ],
        placeholder: '请选择性别',
        allowClear: true,
      },
    },
    {
      fieldName: 'createTime',
      label: '创建时间',
      component: 'RangePicker',
      componentProps: {
        ...getRangePickerDefaultProps(),
        allowClear: true,
        placeholder: ['开始日期', '结束日期'],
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
      minWidth: 80,
    },
    {
      field: 'gender',
      title: '性别',
      minWidth: 60,
      slots: {
        default: 'gender',
      },
    },
    {
      title: '出生时间',
      minWidth: 180,
      slots: {
        default: 'birthTime',
      },
    },
    {
      field: 'birthPlace',
      title: '出生地点',
      minWidth: 120,
    },
    {
      field: 'yearPillar',
      title: '年柱',
      minWidth: 70,
    },
    {
      field: 'monthPillar',
      title: '月柱',
      minWidth: 70,
    },
    {
      field: 'dayPillar',
      title: '日柱',
      minWidth: 70,
    },
    {
      field: 'hourPillar',
      title: '时柱',
      minWidth: 70,
    },
    {
      field: 'mingGong',
      title: '命宫',
      minWidth: 70,
    },
    {
      field: 'shenGong',
      title: '身宫',
      minWidth: 70,
    },
    {
      field: 'wuxingJu',
      title: '五行局',
      minWidth: 80,
    },
    {
      field: 'createTime',
      title: '创建时间',
      formatter: 'formatDateTime',
      minWidth: 160,
    },
    {
      title: '操作',
      width: 140,
      fixed: 'right',
      slots: { default: 'actions' },
    },
  ];
}
