<template>
  <div class="records">
    <van-nav-bar title="病历记录" left-arrow @click-left="$router.back()" class="nav-bar" />

    <div class="content">
      <!-- 空状态 -->
      <div v-if="!records.length" class="empty-state">
        <div class="empty-icon">📋</div>
        <div class="empty-title">暂无病历记录</div>
        <div class="empty-desc">完成问诊后，病历会自动保存在这里</div>
        <van-button type="primary" round to="/diagnosis" class="start-btn">
          开始问诊
        </van-button>
      </div>

      <!-- 病历列表 -->
      <div v-else class="record-list">
        <div class="list-header">
          <span class="record-count">共 {{ records.length }} 条记录</span>
          <van-button size="small" plain round @click="clearAllRecords" v-if="records.length > 0">
            清空全部
          </van-button>
        </div>

        <div 
          v-for="record in records" 
          :key="record.id"
          class="record-card"
          @click="showRecordDetail(record)"
        >
          <div class="record-header">
            <div class="record-info">
              <div class="cat-name">🐱 {{ record.catName }}</div>
              <div class="record-time">{{ formatTime(record.createdAt) }}</div>
            </div>
            <van-tag :type="getSeverityType(record.severity)" round size="medium">
              {{ getSeverityEmoji(record.severity) }} {{ getSeverityText(record.severity) }}
            </van-tag>
          </div>
          
          <div class="record-body">
            <div class="symptom-label">主诉症状</div>
            <div class="symptom-text">{{ record.symptom }}</div>
          </div>

          <div class="record-footer">
            <span class="view-detail">查看详情</span>
            <van-icon name="arrow" />
          </div>
        </div>
      </div>
    </div>

    <!-- 病历详情弹窗 -->
    <van-popup v-model:show="showDetail" position="bottom" round style="height: 85%;">
      <div class="detail-popup" v-if="currentRecord">
        <div class="detail-header">
          <div class="detail-close" @click="showDetail = false">
            <van-icon name="cross" size="20" />
          </div>
          <div class="detail-title">病历详情</div>
          <div class="detail-more" @click="showActions = true">
            <van-icon name="ellipsis" size="20" />
          </div>
        </div>

        <div class="detail-content">
          <!-- 严重程度卡片 -->
          <div class="severity-card" :class="'severity-' + currentRecord.severity">
            <div class="severity-icon">{{ getSeverityEmoji(currentRecord.severity) }}</div>
            <div class="severity-info">
              <div class="severity-level">{{ getSeverityText(currentRecord.severity) }}</div>
              <div class="severity-desc">
                {{ currentRecord.severity === 1 ? '可居家观察，注意休息' : 
                   currentRecord.severity === 2 ? '建议尽快就医检查' : '需要立即就医治疗' }}
              </div>
            </div>
          </div>

          <!-- 基本信息 -->
          <div class="info-section">
            <div class="section-title">基本信息</div>
            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">猫咪</div>
                <div class="info-value">{{ currentRecord.catName }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">问诊时间</div>
                <div class="info-value">{{ formatTime(currentRecord.createdAt) }}</div>
              </div>
              <div class="info-item full">
                <div class="info-label">病历编号</div>
                <div class="info-value">{{ currentRecord.id }}</div>
              </div>
            </div>
          </div>

          <!-- 诊断信息 -->
          <div class="info-section">
            <div class="section-title">诊断信息</div>
            <div class="diagnosis-card">
              <div class="diagnosis-item">
                <div class="diagnosis-label">主诉症状</div>
                <div class="diagnosis-value">{{ currentRecord.symptom }}</div>
              </div>
              <van-divider :style="{ borderColor: '#f0f0f0', margin: '16px 0' }" />
              <div class="diagnosis-item">
                <div class="diagnosis-label">初步判断</div>
                <div class="diagnosis-value">{{ currentRecord.diagnosis }}</div>
              </div>
              <van-divider :style="{ borderColor: '#f0f0f0', margin: '16px 0' }" />
              <div class="diagnosis-item">
                <div class="diagnosis-label">建议措施</div>
                <div class="diagnosis-value highlight">{{ currentRecord.suggestion }}</div>
              </div>
            </div>
          </div>

          <!-- 问诊记录 -->
          <div class="info-section">
            <div class="section-title">问诊记录</div>
            <div class="chat-history">
              <div 
                v-for="(msg, index) in currentRecord.chatHistory" 
                :key="index"
                :class="['chat-item', msg.role]"
              >
                <div class="chat-avatar">{{ msg.role === 'user' ? '👤' : '🐱' }}</div>
                <div class="chat-content">
                  <div class="chat-role">{{ msg.role === 'user' ? '我' : '助手' }}</div>
                  <div class="chat-text">{{ msg.content }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </van-popup>

    <!-- 操作菜单 -->
    <van-action-sheet v-model:show="showActions" :actions="actions" @select="onActionSelect" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { showSuccessToast, showConfirmDialog } from 'vant'

const records = ref([])
const showDetail = ref(false)
const currentRecord = ref(null)
const showActions = ref(false)

const actions = [
  { name: '删除此病历', color: '#ee0a24' },
  { name: '取消' }
]

const getSeverityType = (level) => {
  const types = { 1: 'success', 2: 'warning', 3: 'danger' }
  return types[level] || 'default'
}

const getSeverityEmoji = (level) => {
  const emojis = { 1: '🟢', 2: '🟡', 3: '🔴' }
  return emojis[level] || '⚪'
}

const getSeverityText = (level) => {
  const texts = { 1: '轻微', 2: '中等', 3: '紧急' }
  return texts[level] || ''
}

const formatTime = (time) => {
  const date = new Date(time)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${month}月${day}日 ${hour}:${minute}`
}

const loadRecords = () => {
  const storedRecords = localStorage.getItem('medicalRecords')
  if (storedRecords) {
    records.value = JSON.parse(storedRecords)
  }
}

const showRecordDetail = (record) => {
  currentRecord.value = record
  showDetail.value = true
}

const onActionSelect = async (action) => {
  if (action.name === '取消') {
    showActions.value = false
    return
  }
  
  if (action.name === '删除此病历' && currentRecord.value) {
    try {
      await showConfirmDialog({
        title: '删除病历',
        message: '确定要删除这条病历记录吗？'
      })
      
      records.value = records.value.filter(r => r.id !== currentRecord.value.id)
      localStorage.setItem('medicalRecords', JSON.stringify(records.value))
      showDetail.value = false
      showActions.value = false
      showSuccessToast('删除成功')
    } catch {
      showActions.value = false
    }
  }
}

const clearAllRecords = async () => {
  try {
    await showConfirmDialog({
      title: '清空全部',
      message: '确定要清空所有病历记录吗？此操作不可恢复。'
    })
    
    records.value = []
    localStorage.removeItem('medicalRecords')
    showSuccessToast('已清空')
  } catch {
    // 取消
  }
}

onMounted(loadRecords)
</script>

<style scoped>
.records {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.nav-bar {
  background: #fff;
  box-shadow: 0 1px 0 #f0f0f0;
}

.content {
  padding: 16px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 72px;
  margin-bottom: 20px;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
  color: #95a5a6;
  margin-bottom: 32px;
}

.start-btn {
  padding: 0 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.record-count {
  font-size: 14px;
  color: #95a5a6;
}

.record-card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  cursor: pointer;
  transition: transform 0.2s;
}

.record-card:active {
  transform: scale(0.98);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.cat-name {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.record-time {
  font-size: 12px;
  color: #95a5a6;
  margin-top: 4px;
}

.record-body {
  padding: 12px;
  background: #f8f9fa;
  border-radius: 10px;
  margin-bottom: 12px;
}

.symptom-label {
  font-size: 12px;
  color: #95a5a6;
  margin-bottom: 4px;
}

.symptom-text {
  font-size: 14px;
  color: #2c3e50;
}

.record-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  color: #667eea;
  font-size: 13px;
}

.detail-popup {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.detail-title {
  font-size: 17px;
  font-weight: 600;
  color: #2c3e50;
}

.detail-close, .detail-more {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #95a5a6;
}

.detail-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.severity-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-radius: 16px;
  margin-bottom: 16px;
}

.severity-card.severity-1 {
  background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
}

.severity-card.severity-2 {
  background: linear-gradient(135deg, #fff3cd 0%, #ffeaa7 100%);
}

.severity-card.severity-3 {
  background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
}

.severity-icon {
  font-size: 40px;
}

.severity-level {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
}

.severity-desc {
  font-size: 13px;
  color: #666;
  margin-top: 4px;
}

.info-section {
  margin-bottom: 16px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
  padding-left: 4px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.info-item {
  background: #fff;
  padding: 12px;
  border-radius: 12px;
}

.info-item.full {
  grid-column: span 2;
}

.info-label {
  font-size: 12px;
  color: #95a5a6;
  margin-bottom: 4px;
}

.info-value {
  font-size: 14px;
  color: #2c3e50;
}

.diagnosis-card {
  background: #fff;
  padding: 16px;
  border-radius: 12px;
}

.diagnosis-item {
  margin-bottom: 0;
}

.diagnosis-label {
  font-size: 12px;
  color: #95a5a6;
  margin-bottom: 4px;
}

.diagnosis-value {
  font-size: 14px;
  color: #2c3e50;
  line-height: 1.5;
}

.diagnosis-value.highlight {
  color: #667eea;
  font-weight: 500;
}

.chat-history {
  background: #fff;
  padding: 16px;
  border-radius: 12px;
}

.chat-item {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.chat-item:last-child {
  margin-bottom: 0;
}

.chat-avatar {
  width: 32px;
  height: 32px;
  background: #f5f7fa;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  flex-shrink: 0;
}

.chat-content {
  flex: 1;
}

.chat-role {
  font-size: 12px;
  color: #95a5a6;
  margin-bottom: 4px;
}

.chat-text {
  font-size: 13px;
  color: #2c3e50;
  line-height: 1.5;
  white-space: pre-line;
}
</style>
