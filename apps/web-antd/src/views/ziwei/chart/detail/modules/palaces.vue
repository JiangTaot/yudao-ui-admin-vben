<script setup lang="ts">
import type { ZiweiChartApi } from '#/api/ziwei/chart';

import { computed, ref } from 'vue';

import { Button, Card, Spin, Tag } from 'ant-design-vue';

import { interpretPalace } from '#/api/ziwei/ai';

const props = defineProps<{
  birthPlace: string;
  birthTime: string;
  chartId: number;
  dayPillar: string;
  gender: number;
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

// ========== 三方四正 ==========
const DIZHI_ORDER = [
  '子',
  '丑',
  '寅',
  '卯',
  '辰',
  '巳',
  '午',
  '未',
  '申',
  '酉',
  '戌',
  '亥',
];

const selectedDizhi = ref<null | string>(null);

/** 获取某地支的三方四正（4个相关宫位） */
function getSifangSanZheng(dizhi: string): string[] {
  const idx = DIZHI_ORDER.indexOf(dizhi);
  if (idx === -1) return [];
  // 三方：本宫 + 每隔4位(顺/逆)
  const sanfang = [
    DIZHI_ORDER[idx]!,
    DIZHI_ORDER[(idx + 4) % 12]!,
    DIZHI_ORDER[(idx + 8) % 12]!,
  ];
  // 四正：+ 对宫（6位）
  const opposite = DIZHI_ORDER[(idx + 6) % 12]!;
  return [...sanfang, opposite];
}

const relatedDizhi = computed(() => {
  if (!selectedDizhi.value) return new Set<string>();
  return new Set(getSifangSanZheng(selectedDizhi.value));
});

function handleCellClick(dizhi: string) {
  selectedDizhi.value = selectedDizhi.value === dizhi ? null : dizhi;
  // 切换选中时清除之前的宫位 AI 结果
  palaceAiResult.value = '';
  palaceAiError.value = '';
}

// ========== 宫位 AI 解读 ==========
const palaceAiLoading = ref(false);
const palaceAiResult = ref('');
const palaceAiError = ref('');

/** 获取当前选中宫位的 palaceType */
const selectedPalaceType = computed(() => {
  if (!selectedDizhi.value) return null;
  const p = palaceByDizhi.value[selectedDizhi.value];
  return p ? p.palaceType : null;
});

async function handlePalaceAiInterpret() {
  if (!selectedDizhi.value || !selectedPalaceType.value) return;
  palaceAiLoading.value = true;
  palaceAiResult.value = '';
  palaceAiError.value = '';
  try {
    const result = await interpretPalace(
      props.chartId,
      selectedPalaceType.value,
    );
    palaceAiResult.value = result;
  } catch (error: any) {
    palaceAiError.value = `解读失败：${error.message || '未知错误'}`;
  } finally {
    palaceAiLoading.value = false;
  }
}

function isRelated(dizhi: string): boolean {
  return relatedDizhi.value.has(dizhi);
}
function isSelected(dizhi: string): boolean {
  return selectedDizhi.value === dizhi;
}
function isOtherDimmed(dizhi: string): boolean {
  // 有选中且当前宫位不在三方四正中时置灰
  return selectedDizhi.value !== null && !relatedDizhi.value.has(dizhi);
}

/** 三方四正连线坐标（SVG viewBox 0-100） */
const sifangLines = computed(() => {
  if (!selectedDizhi.value) return [];
  const targets = getSifangSanZheng(selectedDizhi.value);
  const center = (pos: { col: number; row: number }) => ({
    x: (pos.col - 0.5) * 25,
    y: (pos.row - 0.5) * 25,
  });
  const from = center(DIZHI_POSITIONS[selectedDizhi.value]!);
  // 选中宫位到其他三方四正宫位的连线
  const lines = targets
    .filter((d) => d !== selectedDizhi.value)
    .map((d) => ({ from, to: center(DIZHI_POSITIONS[d]!) }));
  // 三方中两个非选中宫位之间的连线（前两个即三方伙伴）
  const sanfangOthers = targets.filter(
    (d) => d !== selectedDizhi.value && targets.indexOf(d) < 3,
  );
  if (sanfangOthers.length === 2) {
    lines.push({
      from: center(DIZHI_POSITIONS[sanfangOthers[0]!]!),
      to: center(DIZHI_POSITIONS[sanfangOthers[1]!]!),
    });
  }
  return lines;
});
</script>

<template>
  <Card title="命盘十二宫" :bordered="false" class="palace-chart-card">
    <div class="chart-grid">
      <!-- 三方四正连线 -->
      <svg
        v-if="selectedDizhi"
        class="sifang-lines"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
      >
        <line
          v-for="(seg, i) in sifangLines"
          :key="i"
          :x1="seg.from.x"
          :y1="seg.from.y"
          :x2="seg.to.x"
          :y2="seg.to.y"
          stroke="#1677ff"
          stroke-width="0.4"
          stroke-dasharray="2 2"
          opacity="0.65"
        />
      </svg>
      <!-- 十二宫 -->
      <div
        v-for="item in outerPalaces"
        :key="item.dizhi"
        class="chart-cell"
        :style="{ gridRow: item.row, gridColumn: item.col }"
        :class="{
          'cell-minggong': isMingGong(item.palace),
          'cell-shengong': isShenGongCheck(item.palace),
          'cell-selected': isSelected(item.dizhi),
          'cell-related': isRelated(item.dizhi) && !isSelected(item.dizhi),
          'cell-dimmed': isOtherDimmed(item.dizhi),
        }"
        @click="handleCellClick(item.dizhi)"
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
              class="star-item major"
              :style="{
                backgroundColor: `${BRIGHTNESS_COLOR[s.brightness] || '#8c8c8c'}22`,
              }"
            >
              <span
                class="star-name-v"
                :style="{ color: BRIGHTNESS_COLOR[s.brightness] || '#8c8c8c' }"
                >{{ s.starName }}</span>
              <span v-if="s.brightness" class="brightness-h">({{ s.brightness }})</span>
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
              class="star-item aux"
            >
              <span
                class="star-name-v"
                :style="{ color: BRIGHTNESS_COLOR[s.brightness] || '#555' }"
                >{{ s.starName }}</span>
              <span v-if="s.brightness" class="brightness-h">({{ s.brightness }})</span>
              <span
                v-if="s.sihuaType"
                class="sihua-dot sm"
                :style="{ backgroundColor: SIHUA_BG[s.sihuaType] || '#666' }"
                >{{ s.sihuaType }}</span>
            </div>
            <!-- 杂曜 -->
            <div
              v-for="s in item.palace.minorStars"
              :key="s.starCode"
              class="star-item"
            >
              <span
                class="star-name-v minor"
                :style="{ color: BRIGHTNESS_COLOR[s.brightness] || '#999' }"
                >{{ s.starName }}</span>
              <span v-if="s.brightness" class="brightness-h">({{ s.brightness }})</span>
            </div>
          </div>
          <div v-else class="cell-empty">—</div>
        </template>
      </div>

      <!-- 中心区域：基本信息 -->
      <div class="center-cell">
        <div class="center-content">
          <!-- 第一行：性别 + 出生时间 + 出生地点 -->
          <div class="center-basic-row">
            <span class="center-gender">{{ gender === 1 ? '男' : '女' }}</span>
            <span class="center-sep">|</span>
            <span class="center-birth-time">{{ birthTime }}</span>
            <span v-if="birthPlace" class="center-sep">|</span>
            <span v-if="birthPlace" class="center-birth-place">{{
              birthPlace
            }}</span>
          </div>
          <!-- 第二行：命宫 / 身宫 / 五行局 -->
          <div class="center-row">
            <span class="center-label">命宫</span>
            <span class="center-value">{{ mingGong }}</span>
            <span class="center-row-sep">|</span>
            <span class="center-label">身宫</span>
            <span class="center-value">{{ shenGong }}</span>
            <span class="center-row-sep">|</span>
            <span class="center-label">五行局</span>
            <span class="center-value">{{ wuxingJu }}</span>
          </div>
          <!-- 第三行：四柱 -->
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

    <!-- 宫位 AI 解读 -->
    <div v-if="selectedDizhi && selectedPalaceType" class="palace-ai-section">
      <div class="palace-ai-header">
        <span class="palace-ai-title">
          {{ palaceByDizhi[selectedDizhi]?.palaceName }} AI 解读
        </span>
        <Button
          type="primary"
          size="small"
          :loading="palaceAiLoading"
          @click="handlePalaceAiInterpret"
        >
          {{ palaceAiResult ? '重新解读' : '开始解读' }}
        </Button>
      </div>
      <div v-if="palaceAiLoading" class="palace-ai-loading">
        <Spin />
        <span class="ml-2 text-sm text-gray-500">AI 正在解读此宫位...</span>
      </div>
      <div v-else-if="palaceAiError" class="palace-ai-error">
        {{ palaceAiError }}
      </div>
      <div
        v-else-if="palaceAiResult"
        class="palace-ai-result"
        v-html="palaceAiResult.replace(/\n/g, '<br>')"
      ></div>
      <div v-else class="palace-ai-hint">
        点击"开始解读"按钮，AI 将分析此宫位的星曜配置与运势含义
      </div>
    </div>
  </Card>
</template>

<style scoped>
.chart-grid {
  position: relative;
  display: grid;
  grid-template-rows: 1fr 1fr 1fr 1fr;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  gap: 1px;
  max-width: 520px;
  aspect-ratio: 1 / 1;
  margin: 0 auto;
  background: #d9d9d9;
  border: 1px solid #d9d9d9;
}

/* 三方四正连线层 */
.sifang-lines {
  position: absolute;
  inset: 0;
  z-index: 2;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* ========== 宫格 ========== */
.chart-cell {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 2px;
  overflow: hidden;
  cursor: pointer;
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

/* ========== 三方四正高亮 ========== */
.cell-selected {
  position: relative;
  z-index: 1;
  background: #e6f4ff !important;
  box-shadow: inset 0 0 0 2px #1677ff !important;
}

.cell-related {
  background: #f0f8ff !important;
  box-shadow: inset 0 0 0 2px #91caff !important;
}

.cell-dimmed {
  opacity: 0.45;
  transition: opacity 0.2s;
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
  padding: 5px 4px;
  text-align: center;
}

.center-row {
  display: flex;
  gap: 2px;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
}

.center-label {
  min-width: 20px;
  font-size: 12px;
  color: #999;
  text-align: right;
}

.center-value {
  font-size: 14px;
  font-weight: 700;
  color: #1a1a1a;
}

.center-row-sep {
  margin: 0 2px;
  font-size: 10px;
  color: #d9d9d9;
}

.center-basic-row {
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;
  padding-bottom: 4px;
  margin-bottom: 4px;
  border-bottom: 1px solid #e8e0d5;
}

.center-gender {
  font-size: 14px;
  font-weight: 700;
  color: #1a1a1a;
}

.center-sep {
  font-size: 10px;
  color: #d9d9d9;
}

.center-birth-time {
  font-size: 13px;
  color: #333;
}

.center-birth-place {
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
  color: #333;
  white-space: nowrap;
}

.center-pillars {
  display: flex;
  gap: 4px;
  justify-content: center;
  padding-top: 4px;
  margin-top: 5px;
  border-top: 1px solid #e8e0d5;
}

.pillar-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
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
  font-size: 14px;
  font-weight: 700;
  color: #1a1a1a;
}

.shen-tag {
  padding: 0 2px !important;
  font-size: 8px !important;
  line-height: 11px !important;
}

/* ========== 元信息 ========== */
.cell-meta {
  display: flex;
  gap: 3px;
  align-items: center;
  justify-content: center;
  margin-bottom: 1px;
  font-size: 12px;
  color: #666;
}

.cell-dizhi {
  font-size: 12px;
  font-weight: 600;
  color: #e6a23c;
}

.cell-tiangan {
  font-size: 12px;
  color: #8c8c8c;
}

.cell-daxian {
  font-size: 10px;
  color: #e6a23c;
}

/* ========== 星曜：横向排列、文字竖写 ========== */
.cell-stars {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 2px;
  align-content: flex-start;
  align-items: flex-start;
  overflow-y: auto;
}

/* 单颗星曜容器（主星/辅星用） */
.star-item {
  display: flex;
  flex-direction: column;
  gap: 0;
  align-items: center;
}

.star-item.major {
  padding: 1px 2px;
  border-radius: 3px;
}

/* 竖向星名 */
.star-name-v {
  font-size: 15px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: 1px;
  writing-mode: vertical-rl;
  text-orientation: upright;
}

.star-item.aux .star-name-v {
  font-size: 13px;
  font-weight: 600;
}

.star-name-v.minor {
  font-size: 11px;
  font-weight: 500;
  line-height: 1.2;
  opacity: 0.75;
}

/* 横向亮度标注 */
.brightness-h {
  font-size: 10px;
  line-height: 1;
  color: inherit;
  opacity: 0.6;
}

/* 四化小圆点 */
.sihua-dot {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  color: #fff;
  border-radius: 50%;
}

.sihua-dot.sm {
  width: 12px;
  height: 12px;
  font-size: 9px;
}

.cell-empty {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #ccc;
}

/* ========== 宫位 AI 解读 ========== */
.palace-ai-section {
  padding: 12px;
  margin-top: 12px;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
}

.palace-ai-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.palace-ai-title {
  font-size: 14px;
  font-weight: 600;
  color: #1a1a1a;
}

.palace-ai-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 0;
}

.palace-ai-error {
  padding: 12px;
  font-size: 13px;
  color: #cf1322;
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 6px;
}

.palace-ai-result {
  max-height: 400px;
  padding: 12px;
  overflow-y: auto;
  font-size: 13px;
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
  background: #fff;
  border-radius: 4px;
}

.palace-ai-hint {
  padding: 16px 0;
  font-size: 13px;
  color: #999;
  text-align: center;
}
</style>
