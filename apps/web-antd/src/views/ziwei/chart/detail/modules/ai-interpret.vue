<script setup lang="ts">
import { ref } from 'vue';

import { Button, Card, Input, Spin, Tag } from 'ant-design-vue';

const props = defineProps<{
  chartId: number;
}>();

const loading = ref(false);
const streaming = ref(false);
const question = ref('');
const answer = ref('');
const error = ref('');

const PRESET_QUESTIONS = [
  { label: '整体运势', question: '请对这个命盘进行全面解读分析。' },
  { label: '事业发展', question: '请分析此命盘的事业发展和官禄宫。' },
  { label: '财运分析', question: '请分析此命盘的财帛宫和财运走势。' },
  { label: '感情婚姻', question: '请分析此命盘的夫妻宫和感情运势。' },
  { label: '健康状况', question: '请分析此命盘的健康相关宫位。' },
  { label: '大限走势', question: '请分析当前大限的主要特点和注意事项。' },
];

/** 提交解读请求 */
async function doInterpret(q: string) {
  if (!q.trim()) return;
  loading.value = true;
  streaming.value = true;
  answer.value = '';
  error.value = '';

  try {
    const response = await fetch(
      `/admin-api/ziwei/ai/interpret/${props.chartId}/stream?question=${encodeURIComponent(q)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
        },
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

      // SSE 格式: data: xxx\n\n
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
      <span class="loading-text">AI 正在解读命盘...</span>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="answer-error">
      {{ error }}
    </div>

    <!-- 解读结果 -->
    <div v-if="answer && !loading" class="answer-content">
      <div class="answer-text" v-html="answer.replace(/\n/g, '<br>')"></div>
    </div>
  </Card>
</template>

<style scoped>
.ai-interpret-card {
  margin-top: 16px;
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

.answer-content {
  max-height: 500px;
  padding: 16px;
  overflow-y: auto;
  background: #fafafa;
  border-radius: 8px;
}

.answer-text {
  font-size: 14px;
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
}
</style>
