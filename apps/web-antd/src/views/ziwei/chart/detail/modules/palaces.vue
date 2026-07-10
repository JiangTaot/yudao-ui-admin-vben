<script setup lang="ts">
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { computed } from 'vue';

import { Card, Tag } from 'ant-design-vue';

const props = defineProps<{
  dayPillar: string;
  hourPillar: string;
  mingGong: string;
  monthPillar: string;
  palaces: ZiweiChartApi.PalaceVO[];
  shenGong: string;
  wuxingJu: string;
  yearPillar: string;
}>();

// ========== 地支 → grid-row/col (1-indexed) ==========
const DIZHI_POSITIONS: Record<string, { col: number; row: number }> = {
  巳: { row: 1, col: 1 },
  午: { row: 1, col: 2 },
  未: { row: 1, col: 3 },
  申: { row: 1, col: 4 },
  辰: { row: 2, col: 1 },
  酉: { row: 2, col: 4 },
  卯: { row: 3, col: 1 },
  戌: { row: 3, col: 4 },
  寅: { row: 4, col: 1 },
  丑: { row: 4, col: 2 },
  子: { row: 4, col: 3 },
  亥: { row: 4, col: 4 },
};

// ========== 亮度颜色 ==========
const BRIGHTNESS_COLOR: Record<string, string> = {
  庙: '#f5222d',
  旺: '#fa541c',
  得: '#fa8c16',
  利: '#fadb14',
  平: '#52c41a',
  陷: '#8c8c8c',
};

const SIHUA_BG: Record<string, string> = {
  禄: '#52c41a',
  权: '#722ed1',
  科: '#1890ff',
  忌: '#f5222d',
};

// ========== 提取地支（去掉"宫"后缀）==========
function extractDizhi(value: string): string {
  if (!value) return '';
  return value.replace(/宫$/, '');
}

const mingGongDizhi = computed(() => extractDizhi(props.mingGong));
const shenGongDizhi = computed(() => extractDizhi(props.shenGong));

// ========== 按地支建立宫位索引 ==========
const palaceByDizhi = computed(() => {
  const map: Record<string, ZiweiChartApi.PalaceVO> = {};
  for (const p of props.palaces || []) {
    if (p.dizhi) map[p.dizhi] = p;
  }
  return map;
});

// ========== 外围12宫（按地支位置排列）==========
const outerPalaces = computed(() => {
  return Object.entries(DIZHI_POSITIONS).map(([dizhi, pos]) => {
    const palace = palaceByDizhi.value[dizhi] ?? null;
    return { dizhi, palace, row: pos.row, col: pos.col };
  });
});

// ========== 辅助方法 ==========
function isMingGong(p: null | ZiweiChartApi.PalaceVO) {
  if (!p) return false;
  return p.dizhi === mingGongDizhi.value;
}
function isShenGongCheck(p: null | ZiweiChartApi.PalaceVO) {
  if (!p) return false;
  return p.isShenGong || p.dizhi === shenGongDizhi.value;
}
function hasStars(p: ZiweiChartApi.PalaceVO) {
  return (
    p.majorStars.length + p.auxiliaryStars.length + p.minorStars.length > 0
  );
}
</script>

<template>
  <Card title="命盘十二宫" :bordered="false" class="palace-chart-card">
    <div class="chart-grid">
      <!-- 十二宫 -->
      <div
        v-for="item in outerPalaces"
        :key="item.dizhi"
        class="chart-cell"
        :style="{ gridRow: item.row, gridColumn: item.col }"
        :class="{
          'cell-minggong': isMingGong(item.palace),
          'cell-shengong': isShenGongCheck(item.palace),
        }"
      >
        <template v-if="item.palace">
          <!-- 宫位名 + 身宫标记 -->
          <div class="cell-header">
            <span class="cell-name">{{ item.palace.palaceName }}</span>
            <Tag v-if="item.palace.isShenGong" color="orange" class="shen-tag">
              身
            </Tag>
          </div>

          <!-- 地支 + 天干 + 大限 -->
          <div class="cell-meta">
            <span class="cell-dizhi">{{ item.palace.dizhi }}</span>
            <span class="cell-tiangan">{{ item.palace.tianGan }}</span>
            <span v-if="item.palace.daXianLabel" class="cell-daxian">{{
              item.palace.daXianLabel
            }}</span>
          </div>

          <!-- 星曜 -->
          <div v-if="hasStars(item.palace)" class="cell-stars">
            <!-- 主星 -->
            <div
              v-for="s in item.palace.majorStars"
              :key="s.starCode"
              class="star-line"
            >
              <Tag
                :color="BRIGHTNESS_COLOR[s.brightness] || '#8c8c8c'"
                size="small"
              >
                {{ s.starName }}
                <span v-if="s.brightness" class="brightness">({{ s.brightness }})</span>
              </Tag>
              <span
                v-if="s.sihuaType"
                class="sihua-dot"
                :style="{ backgroundColor: SIHUA_BG[s.sihuaType] || '#666' }"
                >{{ s.sihuaType }}</span>
            </div>
            <!-- 辅星 -->
            <div
              v-for="s in item.palace.auxiliaryStars"
              :key="s.starCode"
              class="star-line"
            >
              <span class="aux-star">{{ s.starName }}</span>
              <span
                v-if="s.sihuaType"
                class="sihua-dot sm"
                :style="{ backgroundColor: SIHUA_BG[s.sihuaType] || '#666' }"
                >{{ s.sihuaType }}</span>
            </div>
            <!-- 杂曜 -->
            <div v-if="item.palace.minorStars.length" class="minor-stars">
              <span
                v-for="s in item.palace.minorStars"
                :key="s.starCode"
                class="minor-star"
                >{{ s.starName }}</span>
            </div>
          </div>
          <div v-else class="cell-empty">—</div>
        </template>
      </div>

      <!-- 中心区域 -->
      <div class="center-cell">
        <div class="center-content">
          <div class="center-row">
            <span class="center-label">命宫</span>
            <span class="center-value">{{ mingGong }}</span>
          </div>
          <div class="center-row">
            <span class="center-label">身宫</span>
            <span class="center-value">{{ shenGong }}</span>
          </div>
          <div class="center-row">
            <span class="center-label">五行局</span>
            <span class="center-value">{{ wuxingJu }}</span>
          </div>
          <div class="center-pillars">
            <div class="pillar-item">
              <span class="pillar-label">年</span>
              <span class="pillar-value">{{ yearPillar }}</span>
            </div>
            <div class="pillar-item">
              <span class="pillar-label">月</span>
              <span class="pillar-value">{{ monthPillar }}</span>
            </div>
            <div class="pillar-item">
              <span class="pillar-label">日</span>
              <span class="pillar-value">{{ dayPillar }}</span>
            </div>
            <div class="pillar-item">
              <span class="pillar-label">时</span>
              <span class="pillar-value">{{ hourPillar }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Card>
</template>

<style scoped>
.chart-grid {
  display: grid;
  grid-template-rows: 1fr 1fr 1fr 1fr;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 1px;
  max-width: 800px;
  aspect-ratio: 1 / 1;
  margin: 0 auto;
  background: #d9d9d9;
  border: 1px solid #d9d9d9;
}

/* ========== 宫格 ========== */
.chart-cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 4px 3px;
  overflow: hidden;
  background: #fff;
  transition: box-shadow 0.2s;
}

.cell-minggong {
  box-shadow: inset 0 0 0 2px #e6a23c;
}

.cell-shengong {
  box-shadow: inset 0 0 0 2px #f56c6c;
}

.cell-minggong.cell-shengong {
  box-shadow:
    inset 0 0 0 2px #e6a23c,
    inset 0 0 0 4px #f56c6c44;
}

/* ========== 中心区域 ========== */
.center-cell {
  display: flex;
  grid-row: 2 / 4;
  grid-column: 2 / 4;
  align-items: center;
  justify-content: center;
  background: #faf9f6;
  border: 1px solid #e8e0d5;
}

.center-content {
  width: 100%;
  padding: 12px;
  text-align: center;
}

.center-row {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
}

.center-label {
  min-width: 36px;
  font-size: 12px;
  color: #999;
  text-align: right;
}

.center-value {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a1a;
}

.center-pillars {
  display: flex;
  gap: 8px;
  justify-content: center;
  padding-top: 8px;
  margin-top: 10px;
  border-top: 1px solid #e8e0d5;
}

.pillar-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  align-items: center;
}

.pillar-label {
  font-size: 10px;
  color: #bbb;
}

.pillar-value {
  font-size: 13px;
  font-weight: 600;
  color: #1a1a1a;
  letter-spacing: 1px;
}

/* ========== 头部 ========== */
.cell-header {
  display: flex;
  gap: 2px;
  align-items: center;
  justify-content: center;
  margin-bottom: 1px;
}

.cell-name {
  font-size: 12px;
  font-weight: 700;
  color: #1a1a1a;
}

.shen-tag {
  padding: 0 2px !important;
  font-size: 9px !important;
  line-height: 12px !important;
}

/* ========== 元信息 ========== */
.cell-meta {
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
  font-size: 10px;
  color: #666;
}

.cell-dizhi {
  font-weight: 600;
  color: #e6a23c;
}

.cell-tiangan {
  color: #8c8c8c;
}

.cell-daxian {
  font-size: 9px;
  color: #e6a23c;
}

/* ========== 星曜 ========== */
.cell-stars {
  flex: 1;
  overflow-y: auto;
}

.star-line {
  display: flex;
  gap: 1px;
  align-items: center;
  margin-bottom: 1px;
}

.brightness {
  font-size: 8px;
  opacity: 0.7;
}

.aux-star {
  font-size: 10px;
  color: #555;
}

.minor-stars {
  display: flex;
  flex-wrap: wrap;
  gap: 1px 3px;
  margin-top: 1px;
}

.minor-star {
  font-size: 9px;
  color: #999;
}

.sihua-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  font-size: 8px;
  font-weight: 700;
  line-height: 1;
  color: #fff;
  border-radius: 50%;
}

.sihua-dot.sm {
  width: 11px;
  height: 11px;
  font-size: 7px;
}

.cell-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #ccc;
}
</style>
