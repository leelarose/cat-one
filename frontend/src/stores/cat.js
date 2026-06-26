import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getCats, getCat, addCat, updateCat, deleteCat } from '../api/cat'

export const useCatStore = defineStore('cat', () => {
  const cats = ref([])
  const currentCat = ref(null)
  const loading = ref(false)

  // 获取猫咪列表
  const fetchCats = async () => {
    loading.value = true
    try {
      const data = await getCats()
      cats.value = data
    } catch (error) {
      console.error('获取猫咪列表失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取单个猫咪
  const fetchCat = async (id) => {
    loading.value = true
    try {
      const data = await getCat(id)
      currentCat.value = data
      return data
    } catch (error) {
      console.error('获取猫咪信息失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 添加猫咪
  const createCat = async (catData) => {
    loading.value = true
    try {
      const data = await addCat(catData)
      cats.value.push(data)
      return data
    } catch (error) {
      console.error('添加猫咪失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 更新猫咪
  const editCat = async (id, catData) => {
    loading.value = true
    try {
      const data = await updateCat(id, catData)
      const index = cats.value.findIndex(c => c.id === id)
      if (index !== -1) {
        cats.value[index] = data
      }
      return data
    } catch (error) {
      console.error('更新猫咪失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 删除猫咪
  const removeCat = async (id) => {
    loading.value = true
    try {
      await deleteCat(id)
      cats.value = cats.value.filter(c => c.id !== id)
    } catch (error) {
      console.error('删除猫咪失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 设置当前猫咪
  const setCurrentCat = (cat) => {
    currentCat.value = cat
  }

  return {
    cats,
    currentCat,
    loading,
    fetchCats,
    fetchCat,
    createCat,
    editCat,
    removeCat,
    setCurrentCat
  }
})
