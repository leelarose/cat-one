<template>
  <div class="diagnosis">
    <!-- 顶部导航 -->
    <van-nav-bar title="智能问诊" left-arrow @click-left="onBack" class="nav-bar">
      <template #right>
        <van-icon name="delete-o" size="20" @click="clearChat" v-if="messages.length > 1" />
      </template>
    </van-nav-bar>

    <!-- 猫咪信息卡 -->
    <div class="cat-info-card" v-if="currentCat && !completed">
      <div class="cat-avatar">🐱</div>
      <div class="cat-details">
        <div class="cat-name">{{ currentCat.name }}</div>
        <div class="cat-status">正在问诊中...</div>
      </div>
      <van-tag type="primary" round size="medium">{{ currentStep }}/{{ totalSteps }}</van-tag>
    </div>

    <!-- 聊天区域 -->
    <div class="chat-container" ref="chatContainer">
      <div class="messages">
        <div 
          v-for="(msg, index) in messages" 
          :key="index"
          :class="['message', msg.role]"
        >
          <div class="avatar-wrapper">
            <div class="avatar">{{ msg.role === 'user' ? '👤' : '🐱' }}</div>
          </div>
          <div class="message-content">
            <div class="message-bubble">
              <div v-if="msg.isResult" class="result-card">
                <div class="result-header">
                  <span class="result-icon">{{ getSeverityEmoji(msg.severity) }}</span>
                  <span class="result-title">诊断结果</span>
                </div>
                <van-divider :style="{ borderColor: '#e8e8e8', margin: '12px 0' }" />
                <div class="result-row">
                  <span class="result-label">严重程度</span>
                  <van-tag :type="getSeverityType(msg.severity)" size="medium">
                    {{ getSeverityText(msg.severity) }}
                  </van-tag>
                </div>
                <div class="result-row">
                  <span class="result-label">初步判断</span>
                  <span class="result-value">{{ msg.diagnosis }}</span>
                </div>
                <div class="result-row">
                  <span class="result-label">建议措施</span>
                  <span class="result-value highlight">{{ msg.suggestion }}</span>
                </div>
              </div>
              <div v-else class="text-content">{{ msg.content }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <div class="input-wrapper">
        <van-field
          v-model="inputMessage"
          placeholder="描述猫咪的症状..."
          :disabled="completed"
          class="input-field"
          @keyup.enter="sendMessage"
        >
          <template #button>
            <van-button 
              type="primary" 
              round
              size="small"
              :disabled="!inputMessage.trim() || completed"
              @click="sendMessage"
              class="send-btn"
            >
              发送
            </van-button>
          </template>
        </van-field>
      </div>
    </div>

    <!-- 猫咪选择器 -->
    <CatSelector 
      v-model:show="showCatSelector"
      @select="onCatSelected"
    />

    <!-- 结果弹窗 -->
    <van-popup v-model:show="showResultDialog" position="center" round class="result-popup">
      <div class="popup-content">
        <div class="popup-icon">{{ getSeverityEmoji(result.severity) }}</div>
        <div class="popup-title">问诊完成</div>
        <div class="popup-severity">{{ getSeverityText(result.severity) }}</div>
        <div class="popup-diagnosis">{{ result.diagnosis }}</div>
        <div class="popup-suggestion">{{ result.suggestion }}</div>
        
        <div class="popup-actions">
          <van-button round block type="primary" @click="goToRecords" class="action-btn">
            查看病历
          </van-button>
          <van-button round block plain @click="continueChat" class="action-btn">
            继续问诊
          </van-button>
        </div>
      </div>
    </van-popup>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showSuccessToast, showConfirmDialog } from 'vant'
import CatSelector from '../components/CatSelector.vue'

const router = useRouter()
const route = useRoute()
const messages = ref([])
const inputMessage = ref('')
const chatContainer = ref(null)
const completed = ref(false)
const showResultDialog = ref(false)
const showCatSelector = ref(false)
const currentCat = ref(null)
const currentStep = ref(1)
const totalSteps = ref(5)

const result = ref({
  severity: 1,
  diagnosis: '',
  suggestion: '',
  symptom: '',
  catId: null,
  catName: '',
  chatHistory: []
})

const chatHistory = ref([])

const severityQuestions = [
  '请告诉我猫咪出现了什么症状？\n例如：呕吐、腹泻、食欲不振、精神萎靡等',
  '这个症状持续多久了？是突然出现还是逐渐加重的？',
  '猫咪现在的精神状态怎么样？活泼还是萎靡？',
  '食欲如何？还正常吃东西喝水吗？',
  '除了刚才提到的症状，还有其他异常吗？\n比如发热、咳嗽、排尿异常等'
]

let currentQuestion = 0

onMounted(() => {
  // 检查是否有传入的猫咪信息
  if (route.query.catId && route.query.catName) {
    currentCat.value = {
      id: route.query.catId,
      name: route.query.catName
    }
    initChat()
  } else {
    // 显示猫咪选择器
    showCatSelector.value = true
  }
})

// 猫咪选择回调
const onCatSelected = (cat) => {
  currentCat.value = cat
  initChat()
}

// 初始化聊天
const initChat = () => {
  messages.value = []
  chatHistory.value = []
  currentQuestion = 0
  currentStep.value = 1
  completed.value = false
  inputMessage.value = ''
  
  const catName = currentCat.value?.name || '您的猫咪'
  messages.value.push({
    role: 'assistant',
    content: `你好！我是猫咪健康助手 🐱\n\n我会通过几个问题帮你判断 ${catName} 的健康状况。\n\n${severityQuestions[0]}`
  })
  chatHistory.value.push({
    role: 'assistant',
    content: severityQuestions[0]
  })
}

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const getSeverityType = (level) => {
  const types = { 1: 'success', 2: 'warning', 3: 'danger' }
  return types[level] || 'default'
}

const getSeverityEmoji = (level) => {
  const emojis = { 1: '🟢', 2: '🟡', 3: '🔴' }
  return emojis[level] || '⚪'
}

const getSeverityText = (level) => {
  const texts = { 1: '轻微 - 居家观察', 2: '中等 - 建议就医', 3: '紧急 - 立即就医' }
  return texts[level] || ''
}

const sendMessage = async () => {
  if (!inputMessage.value.trim() || completed.value) return

  const userMessage = inputMessage.value.trim()
  
  messages.value.push({ role: 'user', content: userMessage })
  chatHistory.value.push({ role: 'user', content: userMessage })
  
  inputMessage.value = ''
  scrollToBottom()

  currentQuestion++
  currentStep.value = Math.min(currentQuestion + 1, totalSteps.value)

  if (currentQuestion < severityQuestions.length) {
    setTimeout(() => {
      const question = severityQuestions[currentQuestion]
      messages.value.push({
        role: 'assistant',
        content: question
      })
      chatHistory.value.push({ role: 'assistant', content: question })
      scrollToBottom()
    }, 600)
  } else {
    analyzeAndSaveResult()
  }
}

const analyzeAndSaveResult = () => {
  const allMessages = chatHistory.value.map(m => m.content).join(' ')
  
  let severity = 1
  let diagnosis = '症状较轻，可以先居家观察'
  let suggestion = '保持观察猫咪状态，确保充足饮水和休息。如果症状持续或加重，建议就医检查。'

  // 紧急关键词
  const emergencyKeywords = ['血', '昏迷', '尿闭', '无法排尿', '抽搐', '呼吸困难', '张口呼吸']
  const urgentKeywords = ['频繁呕吐', '频繁腹泻', '不吃', '拒食', '精神萎靡', '两天', '三天', '发热']
  
  if (emergencyKeywords.some(kw => allMessages.includes(kw))) {
    severity = 3
    diagnosis = '情况紧急，可能存在严重健康问题'
    suggestion = '请立即带猫咪去最近的宠物医院急诊！不要拖延，可能危及生命。'
  } else if (urgentKeywords.some(kw => allMessages.includes(kw))) {
    severity = 2
    diagnosis = '建议尽快就医检查'
    suggestion = '建议 24 小时内预约宠物医院，进行专业检查和诊断。'
  }

  const mainSymptom = chatHistory.value.find(m => m.role === 'user')?.content || '未知症状'

  result.value = {
    severity,
    diagnosis,
    suggestion,
    symptom: mainSymptom,
    catId: currentCat.value?.id || null,
    catName: currentCat.value?.name || '我的猫咪',
    chatHistory: [...chatHistory.value]
  }

  setTimeout(() => {
    messages.value.push({
      role: 'assistant',
      isResult: true,
      severity,
      diagnosis,
      suggestion
    })
    
    chatHistory.value.push({
      role: 'assistant',
      content: `诊断结果：${diagnosis}\n严重程度：${getSeverityText(severity)}\n建议：${suggestion}`
    })
    
    scrollToBottom()
    saveMedicalRecord()
    showResultDialog.value = true
    completed.value = true
  }, 800)
}

const saveMedicalRecord = () => {
  const existingRecords = JSON.parse(localStorage.getItem('medicalRecords') || '[]')
  
  const newRecord = {
    id: Date.now().toString(),
    catId: result.value.catId,
    catName: result.value.catName,
    symptom: result.value.symptom,
    severity: result.value.severity,
    diagnosis: result.value.diagnosis,
    suggestion: result.value.suggestion,
    chatHistory: result.value.chatHistory,
    createdAt: new Date().toISOString()
  }
  
  existingRecords.unshift(newRecord)
  localStorage.setItem('medicalRecords', JSON.stringify(existingRecords))
  
  showSuccessToast('病历已保存')
}

const goToRecords = () => {
  showResultDialog.value = false
  router.push('/records')
}

const continueChat = () => {
  showResultDialog.value = false
  completed.value = false
  currentQuestion = severityQuestions.length - 1
}

const clearChat = async () => {
  try {
    await showConfirmDialog({
      title: '清空对话',
      message: '确定要清空当前对话记录吗？'
    })
    initChat()
  } catch {
    // 取消
  }
}

const onBack = () => {
  router.push('/')
}
</script>

<style scoped>
.diagnosis {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f7fa;
}

.nav-bar {
  background: #fff;
  box-shadow: 0 1px 0 #f0f0f0;
}

.cat-info-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  margin: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: #fff;
}

.cat-avatar {
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.cat-details {
  flex: 1;
}

.cat-name {
  font-size: 16px;
  font-weight: 600;
}

.cat-status {
  font-size: 12px;
  opacity: 0.9;
  margin-top: 2px;
}

.chat-container {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  gap: 10px;
  max-width: 85%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.assistant {
  align-self: flex-start;
}

.avatar-wrapper {
  flex-shrink: 0;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.message-content {
  flex: 1;
}

.message-bubble {
  background: #fff;
  padding: 14px 16px;
  border-radius: 18px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  word-break: break-word;
}

.message.user .message-bubble {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff;
  border-radius: 18px 18px 4px 18px;
}

.message.assistant .message-bubble {
  border-radius: 18px 18px 18px 4px;
}

.text-content {
  font-size: 15px;
  line-height: 1.6;
  white-space: pre-line;
}

.result-card {
  padding: 4px 0;
}

.result-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.result-icon {
  font-size: 24px;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
}

.result-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 8px;
}

.result-row:last-child {
  margin-bottom: 0;
}

.result-label {
  font-size: 13px;
  color: #95a5a6;
  width: 70px;
  flex-shrink: 0;
}

.result-value {
  font-size: 14px;
  color: #2c3e50;
}

.result-value.highlight {
  color: #667eea;
  font-weight: 500;
}

.input-area {
  padding: 12px 16px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
}

.input-wrapper {
  background: #f5f7fa;
  border-radius: 24px;
  overflow: hidden;
}

.input-field {
  --van-field-background: transparent;
  padding: 8px 16px;
}

.send-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  padding: 0 20px;
}

.result-popup {
  width: 85%;
  max-width: 340px;
}

.popup-content {
  padding: 32px 24px 24px;
  text-align: center;
}

.popup-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.popup-title {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 8px;
}

.popup-severity {
  font-size: 16px;
  font-weight: 500;
  color: #667eea;
  margin-bottom: 16px;
}

.popup-diagnosis {
  font-size: 14px;
  color: #2c3e50;
  margin-bottom: 8px;
}

.popup-suggestion {
  font-size: 13px;
  color: #95a5a6;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 12px;
  margin-bottom: 24px;
}

.popup-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-btn {
  font-weight: 500;
}
</style>
