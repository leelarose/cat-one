<template>
  <div class="cat-list">
    <van-nav-bar title="我的猫咪" left-arrow @click-left="$router.back()" class="nav-bar">
      <template #right>
        <van-icon name="plus" size="22" @click="showAdd" class="add-icon" />
      </template>
    </van-nav-bar>

    <div class="content">
      <!-- 空状态 -->
      <div v-if="!cats.length" class="empty-state">
        <div class="empty-icon">🐱</div>
        <div class="empty-title">还没有添加猫咪</div>
        <div class="empty-desc">添加您的爱宠，开始健康管理</div>
        <van-button type="primary" round @click="showAdd" class="add-btn">
          添加猫咪
        </van-button>
      </div>

      <!-- 猫咪列表 -->
      <div v-else class="cat-grid">
        <div 
          v-for="cat in cats" 
          :key="cat.id"
          class="cat-card"
          @click="selectCat(cat)"
        >
          <div class="cat-avatar">🐱</div>
          <div class="cat-name">{{ cat.name }}</div>
          <div class="cat-breed">{{ cat.breed }}</div>
          <div class="cat-age">{{ cat.age }} 岁</div>
          <div class="cat-actions">
            <van-button size="mini" round plain @click.stop="editCat(cat)">
              编辑
            </van-button>
            <van-button size="mini" round plain type="danger" @click.stop="deleteCat(cat.id)">
              删除
            </van-button>
          </div>
        </div>

        <!-- 添加卡片 -->
        <div class="cat-card add-card" @click="showAdd">
          <div class="add-icon-large">➕</div>
          <div class="add-text">添加猫咪</div>
        </div>
      </div>
    </div>

    <!-- 添加/编辑弹窗 -->
    <van-popup v-model:show="showForm" position="bottom" round style="height: 60%;">
      <div class="form-popup">
        <div class="form-header">
          <div class="form-title">{{ isEdit ? '编辑猫咪' : '添加猫咪' }}</div>
          <div class="form-close" @click="showForm = false">
            <van-icon name="cross" size="20" />
          </div>
        </div>

        <van-form @submit="submitForm" class="cat-form">
          <div class="form-content">
            <!-- 头像选择 -->
            <div class="avatar-section">
              <div class="avatar-preview">🐱</div>
              <div class="avatar-tip">点击更换头像（暂不支持）</div>
            </div>

            <van-cell-group inset>
              <van-field
                v-model="form.name"
                label="昵称"
                placeholder="给它取个名字"
                required
                :rules="[{ required: true, message: '请输入昵称' }]"
              />
              
              <van-field
                v-model="form.breed"
                is-link
                readonly
                label="品种"
                placeholder="请选择品种"
                required
                @click="showBreedPicker = true"
              />

              <van-field name="gender" label="性别">
                <template #input>
                  <van-radio-group v-model="form.gender" direction="horizontal">
                    <van-radio name="male">公猫</van-radio>
                    <van-radio name="female">母猫</van-radio>
                  </van-radio-group>
                </template>
              </van-field>

              <van-field
                v-model="form.age"
                type="number"
                label="年龄"
                placeholder="请输入年龄（岁）"
                required
              />

              <van-field name="neutered" label="绝育状态">
                <template #input>
                  <van-switch v-model="form.neutered" />
                </template>
              </van-field>

              <van-field
                v-model="form.weight"
                type="number"
                label="体重"
                placeholder="请输入体重（kg）"
              />

              <van-field
                v-model="form.notes"
                rows="2"
                autosize
                label="备注"
                type="textarea"
                placeholder="既往病史、过敏史等"
              />
            </van-cell-group>
          </div>

          <div class="form-actions">
            <van-button round block type="primary" native-type="submit" :loading="submitting">
              {{ isEdit ? '保存修改' : '添加猫咪' }}
            </van-button>
          </div>
        </van-form>
      </div>
    </van-popup>

    <!-- 品种选择 -->
    <van-popup v-model:show="showBreedPicker" position="bottom" round>
      <van-picker
        title="选择品种"
        :columns="breedOptions"
        @confirm="onBreedConfirm"
        @cancel="showBreedPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showSuccessToast, showConfirmDialog } from 'vant'

const router = useRouter()
const cats = ref([])
const showForm = ref(false)
const showBreedPicker = ref(false)
const isEdit = ref(false)
const submitting = ref(false)

const form = reactive({
  id: null,
  name: '',
  breed: '',
  gender: 'male',
  age: '',
  neutered: false,
  weight: '',
  notes: ''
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
const loadCats = () => {
  const storedCats = localStorage.getItem('cats')
  if (storedCats) {
    cats.value = JSON.parse(storedCats)
  }
}

const showAdd = () => {
  isEdit.value = false
  Object.assign(form, {
    id: null,
    name: '',
    breed: '',
    gender: 'male',
    age: '',
    neutered: false,
    weight: '',
    notes: ''
  })
  showForm.value = true
}

const editCat = (cat) => {
  isEdit.value = true
  Object.assign(form, {
    ...cat,
    age: String(cat.age),
    weight: cat.weight ? String(cat.weight) : ''
  })
  showForm.value = true
}

const deleteCat = async (id) => {
  try {
    await showConfirmDialog({
      title: '删除猫咪',
      message: '确定要删除这只猫咪吗？'
    })
    
    cats.value = cats.value.filter(c => c.id !== id)
    localStorage.setItem('cats', JSON.stringify(cats.value))
    showSuccessToast('删除成功')
  } catch {
    // 取消
  }
}

const onBreedConfirm = ({ selectedOptions }) => {
  form.breed = selectedOptions[0]?.text || selectedOptions[0]
  showBreedPicker.value = false
}

const submitForm = () => {
  submitting.value = true
  
  setTimeout(() => {
    if (isEdit.value) {
      // 编辑
      const index = cats.value.findIndex(c => c.id === form.id)
      if (index !== -1) {
        cats.value[index] = {
          ...cats.value[index],
          name: form.name,
          breed: form.breed,
          gender: form.gender,
          age: Number(form.age),
          neutered: form.neutered,
          weight: form.weight ? Number(form.weight) : null,
          notes: form.notes
        }
      }
      showSuccessToast('修改成功')
    } else {
      // 新增
      const newCat = {
        id: Date.now().toString(),
        name: form.name,
        breed: form.breed,
        gender: form.gender,
        age: Number(form.age),
        neutered: form.neutered,
        weight: form.weight ? Number(form.weight) : null,
        notes: form.notes,
        createdAt: new Date().toISOString()
      }
      cats.value.push(newCat)
      showSuccessToast('添加成功')
    }
    
    localStorage.setItem('cats', JSON.stringify(cats.value))
    showForm.value = false
    submitting.value = false
  }, 500)
}

const selectCat = (cat) => {
  router.push({
    path: '/diagnosis',
    query: { catId: cat.id, catName: cat.name }
  })
}

onMounted(loadCats)
</script>

<style scoped>
.cat-list {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.nav-bar {
  background: #fff;
  box-shadow: 0 1px 0 #f0f0f0;
}

.add-icon {
  color: #667eea;
}

.content {
  padding: 16px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 80px;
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

.add-btn {
  padding: 0 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.cat-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  cursor: pointer;
  transition: transform 0.2s;
}

.cat-card:active {
  transform: scale(0.96);
}

.cat-avatar {
  font-size: 48px;
  margin-bottom: 12px;
}

.cat-name {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 4px;
}

.cat-breed {
  font-size: 13px;
  color: #95a5a6;
  margin-bottom: 2px;
}

.cat-age {
  font-size: 12px;
  color: #667eea;
}

.cat-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 12px;
}

.add-card {
  background: #f8f9fa;
  border: 2px dashed #d0d0d0;
}

.add-icon-large {
  font-size: 40px;
  color: #95a5a6;
  margin-bottom: 8px;
}

.add-text {
  font-size: 14px;
  color: #95a5a6;
}

.form-popup {
  height: 100%;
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
}

.form-close {
  color: #95a5a6;
}

.cat-form {
  display: flex;
  flex-direction: column;
  height: calc(100% - 56px);
}

.form-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.avatar-section {
  text-align: center;
  margin-bottom: 20px;
}

.avatar-preview {
  width: 80px;
  height: 80px;
  background: #fff;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}

.avatar-tip {
  font-size: 12px;
  color: #95a5a6;
  margin-top: 8px;
}

.form-actions {
  padding: 16px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
}
</style>
