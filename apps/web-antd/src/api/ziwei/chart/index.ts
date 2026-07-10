import type { PageParam, PageResult } from '@vben/request';

import { requestClient } from '#/api/request';

export namespace ZiweiChartApi {
  /** 星曜 VO */
  export interface StarVO {
    starCode: string; // 星曜编码
    starName: string; // 星曜名称
    brightness: string; // 亮度：庙/旺/得/利/平/不
    sihuaType: string; // 四化类型：禄/权/科/忌
  }

  /** 宫位 VO */
  export interface PalaceVO {
    palaceType: number; // 宫位类型 1-12
    palaceName: string; // 宫位名称
    dizhi: string; // 地支
    tianGan: string; // 天干
    isShenGong: boolean; // 是否为身宫
    daXianLabel: string; // 大限标签
    majorStars: StarVO[]; // 主星列表
    auxiliaryStars: StarVO[]; // 辅星列表
    minorStars: StarVO[]; // 杂曜列表
  }

  /** 本命四化 VO */
  export interface NatalSihuaVO {
    huaLu: null | StarVO; // 化禄
    huaQuan: null | StarVO; // 化权
    huaKe: null | StarVO; // 化科
    huaJi: null | StarVO; // 化忌
  }

  /** 大限 VO */
  export interface DaxianVO {
    ageStart: number; // 起始年龄
    ageEnd: number; // 结束年龄
    palaceName: string; // 对应宫位名称
    direction: string; // 方向：顺行/逆行
  }

  /** 格局详情 VO */
  export interface PatternDetailVO {
    name: string;
    level: string;
    description: string;
    source: string;
    required: string[];
    bonus: string[];
    breaking: string[];
  }

  /** 命盘响应 VO */
  export interface ChartRespVO {
    id: number; // 命盘ID
    solarYear: number; // 公历出生年份
    solarMonth: number; // 公历出生月份
    solarDay: number; // 公历出生日
    solarHour: number; // 公历出生小时
    solarMinute: number; // 公历出生分钟
    gender: number; // 性别：0-女 1-男
    birthPlace: string; // 出生地点
    yearPillar: string; // 年柱
    monthPillar: string; // 月柱
    dayPillar: string; // 日柱
    hourPillar: string; // 时柱
    mingGong: string; // 命宫
    shenGong: string; // 身宫
    wuxingJu: string; // 五行局
    palaces: PalaceVO[]; // 十二宫
    natalSihua: NatalSihuaVO; // 本命四化
    daxians: DaxianVO[]; // 大限列表
    patterns: string[]; // 格局列表
    patternDetails: PatternDetailVO[]; // 格局详情列表
    createTime: number; // 创建时间
  }

  /** 创建命盘请求 VO */
  export interface CreateChartReqVO {
    userId?: number; // 用户ID（可选，留空为当前用户）
    solarYear: number; // 公历出生年份
    solarMonth: number; // 公历出生月份
    solarDay: number; // 公历出生日
    solarHour: number; // 公历出生小时
    solarMinute?: number; // 公历出生分钟
    gender: number; // 性别：0-女 1-男
    birthPlace?: string; // 出生地点
    isDst?: boolean; // 是否夏令时
  }

  /** 分页查询请求 */
  export interface ChartPageReqVO {
    userId?: number; // 用户ID
    gender?: number; // 性别
    createTime?: [string, string]; // 创建时间范围
    pageNo: number; // 页码
    pageSize: number; // 每页条数
  }
}

/** 分页查询命盘列表 */
export function getChartPage(params: PageParam & ZiweiChartApi.ChartPageReqVO) {
  return requestClient.get<PageResult<ZiweiChartApi.ChartRespVO>>(
    '/ziwei/chart/page',
    { params },
  );
}

/** 录入出生信息并排盘 */
export function createChart(data: ZiweiChartApi.CreateChartReqVO) {
  return requestClient.post<ZiweiChartApi.ChartRespVO>(
    '/ziwei/chart/create',
    data,
  );
}

/** 获取命盘详情 */
export function getChart(id: number) {
  return requestClient.get<ZiweiChartApi.ChartRespVO>(
    `/ziwei/chart/get?id=${id}`,
  );
}

/** 删除命盘 */
export function deleteChart(id: number) {
  return requestClient.delete(`/ziwei/chart/delete?id=${id}`);
}
