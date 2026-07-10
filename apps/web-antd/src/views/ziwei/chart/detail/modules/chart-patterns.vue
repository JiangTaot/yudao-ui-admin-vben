<script setup lang="ts">
import { Card, Tag } from 'ant-design-vue';

interface PatternDetailVO {
  name: string;
  level: string;
  description: string;
  source: string;
  required: string[];
  bonus: string[];
  breaking: string[];
}

defineProps<{
  patternDetails?: PatternDetailVO[];
  patterns: string[];
}>();

const LEVEL_COLORS: Record<string, string> = {
  上格: 'red',
  中格: 'orange',
  平格: 'blue',
  恶格: 'default',
};
</script>

<template>
  <Card title="格局分析" :bordered="false">
    <div v-if="patternDetails && patternDetails.length > 0">
      <div
        v-for="pd in patternDetails"
        :key="pd.name"
        class="pattern-detail-item"
      >
        <div class="pattern-header">
          <Tag :color="LEVEL_COLORS[pd.level] || 'default'" class="level-tag">
            {{ pd.level }}
          </Tag>
          <span class="pattern-name">{{ pd.name }}</span>
          <span v-if="pd.source" class="pattern-source">——《{{ pd.source }}》</span>
        </div>

        <p class="pattern-desc">{{ pd.description }}</p>

        <div
          v-if="pd.required && pd.required.length"
          class="pattern-conditions"
        >
          <span class="condition-label required">需满足：</span>
          <Tag v-for="r in pd.required" :key="r" color="green" size="small">
            {{ r }}
          </Tag>
        </div>

        <div v-if="pd.bonus && pd.bonus.length" class="pattern-conditions">
          <span class="condition-label bonus">加分：</span>
          <Tag v-for="b in pd.bonus" :key="b" color="blue" size="small">
            {{ b }}
          </Tag>
        </div>

        <div
          v-if="pd.breaking && pd.breaking.length"
          class="pattern-conditions"
        >
          <span class="condition-label breaking">破格：</span>
          <Tag v-for="bk in pd.breaking" :key="bk" color="red" size="small">
            {{ bk }}
          </Tag>
        </div>
      </div>
    </div>

    <!-- 兼容旧格式（仅名称列表） -->
    <div v-else-if="patterns && patterns.length > 0" class="pattern-list">
      <Tag
        v-for="(pattern, index) in patterns"
        :key="pattern"
        :color="
          [
            'blue',
            'purple',
            'orange',
            'green',
            'red',
            'cyan',
            'geekblue',
            'magenta',
            'gold',
            'lime',
          ][index % 10]
        "
        class="pattern-tag"
      >
        {{ pattern }}
      </Tag>
    </div>

    <div v-else class="text-gray-400">无特殊格局</div>
  </Card>
</template>

<style scoped>
.pattern-tag {
  padding: 4px 12px;
  margin-bottom: 4px;
  font-size: 14px;
}

.pattern-detail-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.pattern-detail-item:last-child {
  border-bottom: none;
}

.pattern-header {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 6px;
}

.level-tag {
  font-weight: 600;
}

.pattern-name {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a1a;
}

.pattern-source {
  font-size: 12px;
  color: #999;
}

.pattern-desc {
  margin: 6px 0;
  font-size: 13px;
  line-height: 1.6;
  color: #555;
}

.pattern-conditions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
  margin-top: 4px;
}

.condition-label {
  min-width: 52px;
  margin-right: 4px;
  font-size: 12px;
}

.condition-label.required {
  color: #52c41a;
}

.condition-label.bonus {
  color: #1890ff;
}

.condition-label.breaking {
  color: #f5222d;
}
</style>
