<script setup lang="ts">
import { computed, ref } from 'vue';

import { Button, Card, Input, Radio, Spin, Switch, Tag } from 'ant-design-vue';

import { interpretChart } from '#/api/ziwei/ai';
import { searchRagKnowledge } from '#/api/ziwei/rag';

const props = defineProps<{
  chartId: number;
}>();

const loading = ref(false);
const streaming = ref(false);
const question = ref('');
const answer = ref('');
const error = ref('');
const streamMode = ref(true);
const ragEnhanced = ref(false);

const PRESET_QUESTIONS = [
  { label: '整体运势', question: '请对这个命盘进行全面解读分析。' },
  { label: '事业发展', question: '请分析此命盘的事业发展和官禄宫。' },
  { label: '财运分析', question: '请分析此命盘的财帛宫和财运走势。' },
  { label: '感情婚姻', question: '请分析此命盘的夫妻宫和感情运势。' },
  { label: '健康状况', question: '请分析此命盘的健康相关宫位。' },
  { label: '大限走势', question: '请分析当前大限的主要特点和注意事项。' },
];

/** 结构化段落类型与图标 */
const SECTION_ICONS: Record<string, string> = {
  概述: '📋',
  命宫: '🏠',
  宫位: '🔑',
  关键: '🔑',
  四化: '✨',
  大限: '📈',
  格局: '🏆',
  建议: '💡',
  总结: '💡',
  财运: '💰',
  事业: '💼',
  感情: '💕',
  婚姻: '💕',
  健康: '❤️',
  综合: '📊',
};

/** 解析 AI 返回文本为结构化段落 */
interface Section {
  title: string;
  icon: string;
  content: string;
}

const structuredSections = computed<Section[]>(() => {
  const text = answer.value;
  if (!text) return [];

  // 尝试按 ## 标题分割
  const mdSplit = text.split(/\n(?:#{1,3}\s*)/).filter(Boolean);
  if (mdSplit.length > 1) {
    return mdSplit.map((part) => {
      const lines = part.split('\n');
      const title = (lines[0] ?? '')
        .replaceAll(/^\*+/g, '')
        .replaceAll(/\*+$/g, '')
        .replaceAll(/[：:]/g, '')
        .trim();
      const content = lines.slice(1).join('\n').trim();
      const icon =
        Object.entries(SECTION_ICONS).find(([k]) => title.includes(k))?.[1] ||
        '📌';
      return { title: title || '分析', icon, content: content || part.trim() };
    });
  }

  // 尝试按中文数字标题分割：一、二、三、 或 1. 2. 3.
  const cnSplit = text
    .split(/\n(?=[一二三四五六七八九十]+[、．.]|(?:\d+)[、．.])/)
    .filter(Boolean);
  if (cnSplit.length > 1) {
    return cnSplit.map((part) => {
      const lines = part.split('\n');
      const title = (lines[0] ?? '').replaceAll(/[：:]/g, '').trim();
      const content = lines.slice(1).join('\n').trim();
      const icon =
        Object.entries(SECTION_ICONS).find(([k]) => title.includes(k))?.[1] ||
        '📌';
      return { title, icon, content: content || part.trim() };
    });
  }

  // 兜底：整段显示
  return [{ title: '解读结果', icon: '📊', content: text.trim() }];
});

/** 获取 RAG 古籍上下文 */
async function fetchRagContext(q: string): Promise<string> {
  try {
    const results = await searchRagKnowledge({ query: q, topK: 3 });
    if (!results || results.length === 0) return '';
    return results
      .map(
        (r, i) =>
          `【古籍参考${i + 1}】《${r.bookTitle}》${r.chapter ? ` ${r.chapter}` : ''}：${r.content}`,
      )
      .join('\n\n');
  } catch {
    return '';
  }
}

/** 流式解读 */
async function doStreamInterpret(q: string) {
  const token = localStorage.getItem('token') || '';
  try {
    const response = await fetch(
      `/admin-api/ziwei/ai/interpret/${props.chartId}/stream?question=${encodeURIComponent(q)}`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
    );

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No reader');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data:')) {
          const text = line.slice(5).trim();
          if (text && text !== '[DONE]') {
            answer.value += text;
          }
        }
      }
    }
  } catch (error: any) {
    error.value = `AI 解读失败：${error.message || '未知错误'}`;
  } finally {
    loading.value = false;
    streaming.value = false;
  }
}

/** 提交解读请求 */
async function doInterpret(q: string) {
  if (!q.trim()) return;
  loading.value = true;
  answer.value = '';
  error.value = '';

  // RAG 增强：先检索古籍
  let fullQuestion = q;
  if (ragEnhanced.value) {
    streaming.value = true;
    const ragCtx = await fetchRagContext(q);
    if (ragCtx) {
      fullQuestion = `请基于以下古籍知识进行解读：\n\n${ragCtx}\n\n---\n问题：${q}`;
    }
  }

  if (streamMode.value) {
    streaming.value = true;
    await doStreamInterpret(fullQuestion);
  } else {
    try {
      const result = await interpretChart(props.chartId, fullQuestion);
      answer.value = result;
    } catch (error: any) {
      error.value = `AI 解读失败：${error.message || '未知错误'}`;
    } finally {
      loading.value = false;
      streaming.value = false;
    }
  }
}

/** 点击预设问题 */
function handlePreset(q: string) {
  question.value = q;
  doInterpret(q);
}

/** 自定义问题 */
function handleAsk() {
  if (question.value.trim()) {
    doInterpret(question.value);
  }
}
</script>

<template>
  <Card title="AI 命盘解读" :bordered="false" class="ai-interpret-card">
    <!-- 模式选择 -->
    <div class="mode-row">
      <span class="mode-label">输出模式：</span>
      <Radio.Group
        v-model:value="streamMode"
        :disabled="streaming"
        size="small"
      >
        <Radio :value="true">流式输出</Radio>
        <Radio :value="false">一次性输出</Radio>
      </Radio.Group>
      <span class="mode-switch">
        <Switch
          v-model:checked="ragEnhanced"
          :disabled="streaming"
          size="small"
        />
        <span class="ml-1 text-xs text-gray-500">古籍增强</span>
      </span>
    </div>

    <!-- 预设问题按钮 -->
    <div class="preset-questions">
      <span class="preset-label">快速提问：</span>
      <Tag
        v-for="pq in PRESET_QUESTIONS"
        :key="pq.label"
        :color="question === pq.question ? 'blue' : 'default'"
        class="preset-tag"
        @click="handlePreset(pq.question)"
      >
        {{ pq.label }}
      </Tag>
    </div>

    <!-- 自定义输入 -->
    <div class="ask-row">
      <Input
        v-model:value="question"
        placeholder="输入你想了解的问题，例如：我的事业何时会有转机？"
        :disabled="streaming"
        @press-enter="handleAsk"
      />
      <Button
        type="primary"
        :loading="streaming"
        :disabled="!question.trim()"
        @click="handleAsk"
      >
        解读
      </Button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="answer-loading">
      <Spin />
      <span class="loading-text">
        {{ ragEnhanced ? 'AI 正在结合古籍解读命盘...' : 'AI 正在解读命盘...' }}
      </span>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="answer-error">
      {{ error }}
    </div>

    <!-- 解读结果：结构化卡片 -->
    <div v-if="answer && !loading" class="answer-sections">
      <div
        v-for="(section, i) in structuredSections"
        :key="i"
        class="section-card"
      >
        <div class="section-header">
          <span class="section-icon">{{ section.icon }}</span>
          <span class="section-title">{{ section.title }}</span>
        </div>
        <div
          class="section-body"
          v-html="section.content.replace(/\n/g, '<br>')"
        ></div>
      </div>
    </div>
  </Card>
</template>

<style scoped>
.ai-interpret-card {
  margin-top: 0;
}

.mode-row {
  display: flex;
  gap: 8px;
  align-items: center;
  padding-bottom: 8px;
  margin-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.mode-label {
  font-size: 13px;
  color: #666;
}

.mode-switch {
  display: inline-flex;
  align-items: center;
  margin-left: auto;
}

.preset-questions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-bottom: 12px;
}

.preset-label {
  font-size: 13px;
  color: #666;
}

.preset-tag {
  cursor: pointer;
  transition: transform 0.15s;
}

.preset-tag:hover {
  transform: scale(1.05);
}

.ask-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.ask-row :deep(.ant-input) {
  flex: 1;
}

.answer-loading {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
  padding: 24px 0;
}

.loading-text {
  font-size: 14px;
  color: #999;
}

.answer-error {
  padding: 12px;
  font-size: 13px;
  color: #cf1322;
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 6px;
}

/* ========== 结构化卡片 ========== */
.answer-sections {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: calc(100vh - 380px);
  overflow-y: auto;
}

.section-card {
  padding: 12px;
  background: #fff;
  border: 1px solid #f0f0f0;
  border-left: 3px solid #1677ff;
  border-radius: 6px;
  transition: border-color 0.2s;
}

.section-card:hover {
  border-left-color: #4096ff;
}

.section-header {
  display: flex;
  gap: 8px;
  align-items: center;
  padding-bottom: 6px;
  margin-bottom: 8px;
  border-bottom: 1px dashed #f0f0f0;
}

.section-icon {
  font-size: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 700;
  color: #1a1a1a;
}

.section-body {
  font-size: 13px;
  line-height: 1.8;
  color: #555;
}
</style>
