import api from './index'

// 获取猫咪列表
export const getCats = () => api.get('/cats')

// 获取单个猫咪信息
export const getCat = (id) => api.get(`/cats/${id}`)

// 添加猫咪
export const addCat = (data) => api.post('/cats', data)

// 更新猫咪信息
export const updateCat = (id, data) => api.put(`/cats/${id}`, data)

// 删除猫咪
export const deleteCat = (id) => api.delete(`/cats/${id}`)
