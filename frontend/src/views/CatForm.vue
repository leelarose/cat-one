<template>
  <div class="cat-form">
    <van-nav-bar 
      :title="isEdit ? '编辑猫咪' : '添加猫咪'" 
      left-arrow
      @click-left="$router.back()"
    />

    <van-form @submit="onSubmit">
      <van-cell-group inset>
        <van-field
          v-model="form.name"
          name="name"
          label="昵称"
          placeholder="请输入猫咪昵称"
          required
          :rules="[{ required: true, message: '请输入昵称' }]"
        />

        <van-field
          v-model="form.breed"
          is-link
          readonly
          name="breed"
          label="品种"
          placeholder="请选择品种"
          required
          @click="showBreedPicker = true"
        />

        <van-field name="gender" label="性别">
          <template #input>
            <van-radio-group v-model="form.gender" direction="horizontal">
              <van-radio name="male">公</van-radio>
              <van-radio name="female">母</van-radio>
            </van-radio-group>
          </template>
        </van-field>

        <van-field
          v-model="form.ageText"
          is-link
          readonly
          name="age"
          label="年龄"
          placeholder="请选择年龄"
          required
          @click="showAgePicker = true"
        />

        <van-field name="neutered" label="绝育状态">
          <template #input>
            <van-switch v-model="form.neutered" />
          </template>
        </van-field>

        <van-field
          v-model="form.weight"
          name="weight"
          label="体重"
          placeholder="请输入体重(kg)"
          type="number"
        />

        <van-field
          v-model="form.notes"
          rows="2"
          autosize
          name="notes"
          label="备注"
          type="textarea"
          placeholder="既往病史、过敏史等"
        />
      </van-cell-group>

      <div class="submit-btn">
        <van-button round block type="primary" native-type="submit" :loading="submitting">
          {{ isEdit ? '保存修改' : '添加猫咪' }}
        </van-button>
      </div>
    </van-form>

    <!-- 品种选择器 -->
    <van-popup v-model:show="showBreedPicker" position="bottom" round>
      <van-picker
        :columns="breedOptions"
        @confirm="onBreedConfirm"
        @cancel="showBreedPicker = false"
      />
    </van-popup>

    <!-- 年龄选择器 -->
    <van-popup v-model:show="showAgePicker" position="bottom" round>
      <van-picker
        :columns="ageOptions"
        @confirm="onAgeConfirm"
        @cancel="showAgePicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCatStore } from '../stores/cat'
import { showSuccessToast, showFailToast } from 'vant'

const router = useRouter()
const route = useRoute()
const catStore = useCatStore()

const isEdit = computed(() => !!route.params.id)
const submitting = ref(false)
const showBreedPicker = ref(false)
const showAgePicker = ref(false)

const form = reactive({
  name: '',
  breed: '',
  gender: 'male',
  age: 1,
  ageText: '',
  neutered: false,
  weight: '',
  notes: ''
})

const breedOptions = [
  '中华田园猫', '英短', '美短', '布偶猫', '折耳猫',
  '暹罗猫', '波斯猫', '缅因猫', '无毛猫', '其他'
]

const ageOptions = Array.from({ length: 20 }, (_, i) => ({
  text: `${i + 1}岁`,
  value: i + 1
}))

const onBreedConfirm = ({ selectedOptions }) => {
  form.breed = selectedOptions[0]?.text || selectedOptions[0]
  showBreedPicker.value = false
}

const onAgeConfirm = ({ selectedOptions }) => {
  form.age = selectedOptions[0]?.value
  form.ageText = selectedOptions[0]?.text
  showAgePicker.value = false
}

onMounted(async () => {
  if (isEdit.value) {
    const cat = await catStore.fetchCat(route.params.id)
    if (cat) {
      Object.assign(form, {
        ...cat,
        ageText: `${cat.age}岁`
      })
    }
  }
})

const onSubmit = async () => {
  submitting.value = true
  try {
    const data = {
      ...form,
      age: Number(form.age),
      weight: form.weight ? Number(form.weight) : null
    }
    
    if (isEdit.value) {
      await catStore.editCat(route.params.id, data)
      showSuccessToast('修改成功')
    } else {
      await catStore.createCat(data)
      showSuccessToast('添加成功')
    }
    
    router.push('/cats')
  } catch (error) {
    showFailToast('操作失败，请重试')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.cat-form {
  min-height: 100vh;
  background-color: #f7f8fa;
}

.submit-btn {
  margin: 16px;
}
</style>
