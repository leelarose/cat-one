<template>
  <van-popup 
    v-model:show="visible" 
    position="bottom" 
    round 
    closeable
    :style="{ height: '70%' }"
    @close="onClose"
  >
    <div class="cat-selector">
      <div class="selector-header">
        <h3 class="selector-title">选择您的猫咪</h3>
        <p class="selector-desc">请选择本次问诊的猫咪</p>
      </div>

      <div class="selector-content">
        <!-- 已有猫咪列表 -->
        <div class="cat-list" v-if="cats.length > 0">
          <div 
            v-for="cat in cats" 
            :key="cat.id"
            class="cat-item"
            :class="{ active: selectedCatId === cat.id }"
            @click="selectCat(cat)"
          >
            <div class="cat-avatar">🐱</div>
            <div class="cat-info">
              <div class="cat-name">{{ cat.name }}</div>
              <div class="cat-detail">{{ cat.breed }} · {{ cat.age }}岁</div>
            </div>
            <van-icon v-if="selectedCatId === cat.id" name="success" class="check-icon" />
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          <div class="empty-icon">🐱</div>
          <div class="empty-text">还没有添加猫咪</div>
          <div class="empty-desc">点击下方按钮快速添加</div>
        </div>

        <!-- 添加新猫 -->
        <div class="add-cat-section">
          <div class="section-title" v-if="cats.length > 0">或者添加新猫咪</div>
          <van-button 
            type="primary" 
            round 
            block 
            plain
            @click="showQuickAdd = true"
          >
            <van-icon name="plus" /> 添加新猫咪
          </van-button>
        </div>
      </div>

      <!-- 确认按钮 -->
      <div class="selector-footer">
        <van-button 
          type="primary" 
          round 
          block 
          :disabled="!selectedCatId"
          @click="confirmSelect"
        >
          开始问诊
        </van-button>
      </div>
    </div>

    <!-- 快速添加弹窗 -->
    <van-popup 
      v-model:show="showQuickAdd" 
      position="bottom" 
      round
      :style="{ height: '50%' }"
    >
      <div class="quick-add-form">
        <div class="form-header">
          <h3 class="form-title">快速添加猫咪</h3>
          <div class="form-close" @click="closeQuickAdd">
            <van-icon name="cross" />
          </div>
        </div>

        <van-form @submit="quickAddCat">
          <van-cell-group inset>
            <van-field
              v-model="quickForm.name"
              label="昵称"
              placeholder="给猫咪取个名字"
              required
              :rules="[{ required: true, message: '请输入昵称' }]"
            />
            <van-field
              v-model="quickForm.age"
              type="number"
              label="年龄"
              placeholder="请输入年龄（岁）"
            >
              <template #button>
                <span class="age-unit">岁</span>
              </template>
            </van-field>
            <van-field
              v-model="quickForm.breed"
              is-link
              readonly
              label="品种"
              placeholder="请选择"
              @click="showBreedPicker = true"
            />
          </van-cell-group>

          <div class="form-footer">
            <van-button round block type="primary" native-type="submit">
              添加并开始问诊
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>

    <!-- 品种选择器 -->
    <van-popup v-model:show="showBreedPicker" position="bottom" round>
      <van-picker
        title="选择品种"
        :columns="breedOptions"
        @confirm="onBreedConfirm"
        @cancel="showBreedPicker = false"
      />
    </van-popup>
  </van-popup>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { showSuccessToast } from 'vant'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:show', 'select', 'close'])

const visible = ref(props.show)
const cats = ref([])
const selectedCatId = ref(null)
const showQuickAdd = ref(false)
const showBreedPicker = ref(false)

const quickForm = reactive({
  name: '',
  age: '',
  breed: '中华田园猫（狸花猫）'
})

const breedOptions = [
  '中华田园猫（狸花猫）',
  '中华田园猫（橘猫）',
  '中华田园猫（黑白猫）',
  '中华田园猫（三花猫）',
  '中华田园猫（白猫）',
  '英国短毛猫（英短）',
  '英国短毛猫（蓝猫）',
  '英国短毛猫（银渐层）',
  '英国短毛猫（金渐层）',
  '美国短毛猫（美短）',
  '美国短毛猫（虎斑）',
  '布偶猫',
  '苏格兰折耳猫',
  '暹罗猫',
  '波斯猫',
  '缅因猫',
  '无毛猫（斯芬克斯）',
  '加菲猫（异国短毛猫）',
  '俄罗斯蓝猫',
  '阿比西尼亚猫',
  '挪威森林猫',
  '土耳其梵猫',
  '日本短尾猫',
  '埃及猫',
  '新加坡猫',
  '孟加拉猫',
  '萨凡纳猫',
  '巴厘猫',
  '雪鞋猫',
  '东奇尼猫',
  '柯尼斯卷毛猫',
  '德文卷毛猫',
  '曼岛猫',
  '哈瓦那棕猫',
  '巧克力猫',
  '其他品种'
]

// 同步显示状态
watch(() => props.show, (val) => {
  visible.value = val
  if (val) {
    loadCats()
  }
})

watch(visible, (val) => {
  emit('update:show', val)
})

// 加载猫咪列表
const loadCats = () => {
  const storedCats = localStorage.getItem('cats')
  if (storedCats) {
    cats.value = JSON.parse(storedCats)
    // 默认选中第一只
    if (cats.value.length > 0 && !selectedCatId.value) {
      selectedCatId.value = cats.value[0].id
    }
  }
}

// 选择猫咪
const selectCat = (cat) => {
  selectedCatId.value = cat.id
}

// 确认选择
const confirmSelect = () => {
  const cat = cats.value.find(c => c.id === selectedCatId.value)
  if (cat) {
    visible.value = false
    emit('select', cat)
  }
}

// 关闭弹窗
const onClose = () => {
  visible.value = false
  emit('close')
}

// 关闭快速添加弹窗
const closeQuickAdd = () => {
  showQuickAdd.value = false
  // 重置表单
  quickForm.name = ''
  quickForm.age = ''
  quickForm.breed = '中华田园猫（狸花猫）'
}

// 品种选择
const onBreedConfirm = ({ selectedOptions }) => {
  quickForm.breed = selectedOptions[0]?.text || selectedOptions[0]
  showBreedPicker.value = false
}

// 快速添加猫咪
const quickAddCat = () => {
  if (!quickForm.name.trim()) {
    return
  }

  const newCat = {
    id: Date.now().toString(),
    name: quickForm.name.trim(),
    age: Number(quickForm.age) || 1,
    breed: quickForm.breed,
    gender: 'male',
    neutered: false,
    weight: null,
    notes: '',
    createdAt: new Date().toISOString()
  }

  // 保存到列表
  cats.value.push(newCat)
  localStorage.setItem('cats', JSON.stringify(cats.value))

  // 关闭快速添加弹窗
  showQuickAdd.value = false

  // 关闭猫咪选择器弹窗
  visible.value = false

  // 重置表单
  quickForm.name = ''
  quickForm.age = ''
  quickForm.breed = '中华田园猫（狸花猫）'

  showSuccessToast('添加成功')

  // 触发选择事件
  emit('select', newCat)
}

onMounted(loadCats)
</script>

<style scoped>
.cat-selector {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.selector-header {
  padding: 20px 16px 16px;
  text-align: center;
  background: #fff;
}

.selector-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 8px;
}

.selector-desc {
  font-size: 14px;
  color: #95a5a6;
  margin: 0;
}

.selector-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.cat-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.cat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
  border: 2px solid transparent;
  transition: all 0.2s;
  cursor: pointer;
}

.cat-item:active {
  transform: scale(0.98);
}

.cat-item.active {
  border-color: #667eea;
  background: #f8f9ff;
}

.cat-avatar {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e8ecef 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.cat-info {
  flex: 1;
}

.cat-name {
  font-size: 16px;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.cat-detail {
  font-size: 13px;
  color: #95a5a6;
}

.check-icon {
  color: #667eea;
  font-size: 20px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #2c3e50;
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
  color: #95a5a6;
}

.add-cat-section {
  margin-top: 16px;
}

.section-title {
  font-size: 14px;
  color: #95a5a6;
  margin-bottom: 12px;
  text-align: center;
}

.selector-footer {
  padding: 16px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
}

/* 快速添加表单 */
.quick-add-form {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.form-title {
  font-size: 17px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.form-close {
  color: #95a5a6;
  font-size: 20px;
  padding: 4px;
}

.form-footer {
  padding: 16px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  margin-top: auto;
}

.age-unit {
  color: #95a5a6;
  font-size: 14px;
}
</style>
