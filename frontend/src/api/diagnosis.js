import api from './index'

// 开始问诊
export const startDiagnosis = (catId) => api.post('/diagnosis/start', { catId })

// 发送消息（流式）
export const sendMessage = (sessionId, message) => 
  api.post('/diagnosis/chat', { sessionId, message })

// 结束问诊
export const endDiagnosis = (sessionId) => api.post(`/diagnosis/end/${sessionId}`)

// 获取问诊记录
export const getDiagnosisRecords = (catId) => api.get(`/diagnosis/records/${catId || ''}`)

// 获取问诊详情
export const getDiagnosisDetail = (id) => api.get(`/diagnosis/${id}`)

// 导出病历 PDF
export const exportPdf = (id) => api.get(`/diagnosis/export/${id}`, { responseType: 'blob' })
