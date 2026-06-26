<template>
  <div class="home">
    <!-- 顶部渐变背景 -->
    <div class="header-bg">
      <div class="header-content">
        <div class="logo">🐱</div>
        <h1 class="title">有猫病</h1>
        <p class="subtitle">AI 辅助判断，守护爱宠健康</p>
      </div>
      <div class="wave"></div>
    </div>

    <div class="content">
      <!-- 功能卡片 -->
      <div class="feature-cards">
        <div class="feature-card diagnosis" @click="$router.push('/diagnosis')">
          <div class="card-icon">🩺</div>
          <div class="card-content">
            <div class="card-title">开始问诊</div>
            <div class="card-desc">智能对话，分析症状</div>
          </div>
          <van-icon name="arrow" class="card-arrow" />
        </div>

        <div class="feature-card cats" @click="$router.push('/cats')">
          <div class="card-icon">🐾</div>
          <div class="card-content">
            <div class="card-title">我的猫咪</div>
            <div class="card-desc">管理宠物档案</div>
          </div>
          <van-icon name="arrow" class="card-arrow" />
        </div>

        <div class="feature-card records" @click="$router.push('/records')">
          <div class="card-icon">📋</div>
          <div class="card-content">
            <div class="card-title">病历记录</div>
            <div class="card-desc">查看历史诊断</div>
          </div>
          <van-icon name="arrow" class="card-arrow" />
        </div>
      </div>

      <!-- 快速入口 -->
      <div class="quick-section">
        <div class="section-title">常见症状</div>
        <div class="quick-tags">
          <van-tag round size="large" class="symptom-tag" @click="quickStart('呕吐')">🤢 呕吐</van-tag>
          <van-tag round size="large" class="symptom-tag" @click="quickStart('腹泻')">💩 腹泻</van-tag>
          <van-tag round size="large" class="symptom-tag" @click="quickStart('食欲不振')">😋 食欲不振</van-tag>
          <van-tag round size="large" class="symptom-tag" @click="quickStart('精神萎靡')">😴 精神萎靡</van-tag>
          <van-tag round size="large" class="symptom-tag" @click="quickStart('排尿异常')">🚽 排尿异常</van-tag>
          <van-tag round size="large" class="symptom-tag" @click="quickStart('咳嗽打喷嚏')">🤧 呼吸问题</van-tag>
        </div>
      </div>

      <!-- 提示信息 -->
      <div class="tips-card">
        <van-notice-bar 
          left-icon="info-o"
          background="transparent"
          color="#ed6a0c"
          class="notice"
        >
          本系统仅供参考，不替代专业兽医诊断
        </van-notice-bar>
        <div class="tips-content">
          <div class="tip-item">
            <van-icon name="shield-o" />
            <span>数据本地存储，保护隐私</span>
          </div>
          <div class="tip-item">
            <van-icon name="clock-o" />
            <span>7×24 小时在线服务</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const quickStart = (symptom) => {
  router.push({
    path: '/diagnosis',
    query: { symptom }
  })
}
</script>

<style scoped>
.home {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.header-bg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px 60px;
  position: relative;
  overflow: hidden;
}

.header-content {
  text-align: center;
  position: relative;
  z-index: 1;
}

.logo {
  font-size: 48px;
  margin-bottom: 12px;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin: 0 0 8px;
  text-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.subtitle {
  font-size: 14px;
  color: rgba(255,255,255,0.9);
  margin: 0;
}

.wave {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 30px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23f5f7fa' d='M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,154.7C960,171,1056,181,1152,165.3C1248,149,1344,107,1392,85.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E") no-repeat bottom;
  background-size: cover;
}

.content {
  padding: 0 16px 24px;
  margin-top: -20px;
  position: relative;
  z-index: 2;
}

.feature-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.feature-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  transition: all 0.3s ease;
  cursor: pointer;
}

.feature-card:active {
  transform: scale(0.98);
}

.card-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  flex-shrink: 0;
}

.feature-card.diagnosis .card-icon {
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
}

.feature-card.cats .card-icon {
  background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%);
}

.feature-card.records .card-icon {
  background: linear-gradient(135deg, #a8e6cf 0%, #88d8b0 100%);
}

.card-content {
  flex: 1;
}

.card-title {
  font-size: 17px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.card-desc {
  font-size: 13px;
  color: #95a5a6;
}

.card-arrow {
  color: #c0c4cc;
  font-size: 16px;
}

.quick-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
  padding-left: 4px;
}

.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.symptom-tag {
  background: #fff !important;
  color: #667eea !important;
  padding: 8px 16px;
  font-size: 13px;
  border: 1px solid #e8e8e8;
  transition: all 0.3s ease;
}

.symptom-tag:active {
  background: #f0f2ff !important;
  border-color: #667eea;
}

.tips-card {
  background: linear-gradient(135deg, #fff9e6 0%, #fff3cd 100%);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid #ffeeba;
}

.notice {
  padding: 0;
  margin-bottom: 12px;
}

.tips-content {
  display: flex;
  gap: 16px;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #856404;
}

.tip-item .van-icon {
  font-size: 14px;
}
</style>
