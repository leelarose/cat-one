<template>
  <div class="record-detail">
    <van-nav-bar 
      title="病历详情" 
      left-arrow
      @click-left="$router.back()"
    >
      <template #right>
        <van-icon name="down" size="20" @click="downloadPdf" />
      </template>
    </van-nav-bar>

    <van-loading v-if="loading" class="loading" />

    <div v-else-if="record" class="content">
      <!-- 严重等级 -->
      <van-cell-group inset class="severity-card">
        <div class="severity-content">
          <div class="severity-icon">{{ severityEmoji }}</div>
          <div class="severity-info">
            <div class="severity-level">{{ severityText }}</div>
            <div class="diagnosis">{{ record.diagnosis }}</div>
          </div>
        </div>
      </van-cell-group>

      <!-- 基本信息 -->
      <van-cell-group inset title="基本信息">
        <van-cell title="猫咪" :value="record.catName" />
        <van-cell title="问诊时间" :value="formatTime(record.createdAt)" />
        <van-cell title="病历编号" :value="record.id" />
      </van-cell-group>

      <!-- 主诉症状 -->
      <van-cell-group inset title="主诉症状">
        <div class="section-content">{{ record.mainSymptom }}</div>
      </van-cell-group>

      <!-- 问诊记录 -->
      <van-cell-group inset title="问诊记录">
        <div class="chat-history">
          <div 
            v-for="(msg, index) in record.chatHistory" 
            :key="index"
            :class="['chat-item', msg.role]"
          >
            <span class="role">{{ msg.role === 'user' ? '我' : '助手' }}</span>
            <span class="message">{{ msg.content }}</span>
          </div>
        </div>
      </van-cell-group>

      <!-- 建议 -->
      <van-cell-group inset title="建议">
        <div class="section-content">{{ record.suggestion }}</div>
      </van-cell-group>

      <!-- 操作按钮 -->
      <div class="actions">
        <van-button type="primary" block @click="downloadPdf">
          下载病历 PDF
        </van-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getDiagnosisDetail, exportPdf } from '../api/diagnosis'
import { showLoadingToast, closeToast } from 'vant'

const route = useRoute()
const loading = ref(true)
const record = ref(null)

const severityEmoji = computed(() => {
  const emojis = { 1: '🟢', 2: '🟡', 3: '🔴' }
  return emojis[record.value?.severity] || '⚪'
})

const severityText = computed(() => {
  const texts = { 1: '轻微 - 可居家观察', 2: '中等 - 建议就医', 3: '紧急 - 立即就医' }
  return texts[record.value?.severity] || ''
})

const formatTime = (time) => {
  const date = new Date(time)
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`
}

const fetchDetail = async () => {
  try {
    const data = await getDiagnosisDetail(route.params.id)
    record.value = data
  } catch (error) {
    console.error('获取详情失败:', error)
  } finally {
    loading.value = false
  }
}

const downloadPdf = async () => {
  showLoadingToast({ message: '生成中...', forbidClick: true })
  try {
    const blob = await exportPdf(route.params.id)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `病历_${record.value?.catName}_${formatTime(record.value?.createdAt)}.pdf`
    link.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('导出失败:', error)
  } finally {
    closeToast()
  }
}

onMounted(fetchDetail)
</script>

<style scoped>
.record-detail {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.loading {
  display: flex;
  justify-content: center;
  padding: 32px;
}

.content {
  padding: 12px;
  padding-bottom: 80px;
}

.severity-card {
  margin-bottom: 12px;
}

.severity-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 16px;
}

.severity-icon {
  font-size: 48px;
}

.severity-level {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
}

.diagnosis {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.section-content {
  padding: 12px 16px;
  font-size: 14px;
  line-height: 1.6;
  color: #323233;
}

.chat-history {
  padding: 12px 16px;
}

.chat-item {
  margin-bottom: 12px;
  padding: 10px 12px;
  background: #f7f8fa;
  border-radius: 8px;
}

.chat-item.user {
  background: #e8f4ff;
}

.chat-item .role {
  font-size: 12px;
  color: #969799;
  margin-right: 8px;
}

.chat-item .message {
  font-size: 14px;
  color: #323233;
}

.actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: #fff;
  box-shadow: 0 -2px 8px rgba(0,0,0,0.05);
}
</style>
