import OpenAI from 'openai'
import { readFile } from 'fs/promises'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// 症状知识库路径
const KNOWLEDGE_PATH = join(__dirname, '../../../knowledge-base/symptoms.json')

export class DiagnosisService {
  constructor() {
    this.openai = null
    this.knowledgeBase = null
    this.initOpenAI()
    this.loadKnowledgeBase()
  }

  initOpenAI() {
    const apiKey = process.env.OPENAI_API_KEY
    if (apiKey) {
      this.openai = new OpenAI({ apiKey })
    }
  }

  async loadKnowledgeBase() {
    try {
      const data = await readFile(KNOWLEDGE_PATH, 'utf-8')
      this.knowledgeBase = JSON.parse(data)
    } catch (error) {
      console.warn('症状知识库加载失败，将使用默认知识')
      this.knowledgeBase = this.getDefaultKnowledge()
    }
  }

  getDefaultKnowledge() {
    return {
      symptoms: [
        {
          name: '呕吐',
          questions: ['呕吐频率如何？一天几次？', '呕吐物是什么颜色？有血丝吗？', '精神状态如何？', '食欲怎么样？'],
          conditions: [
            { severity: 1, diagnosis: '轻微肠胃不适', criteria: '偶尔呕吐，精神食欲正常' },
            { severity: 2, diagnosis: '急性肠胃炎', criteria: '频繁呕吐，食欲下降' },
            { severity: 3, diagnosis: '肠梗阻/中毒', criteria: '剧烈呕吐，精神萎靡，拒食' }
          ]
        },
        {
          name: '腹泻',
          questions: ['便便是什么颜色？有血吗？', '腹泻频率？', '精神状态如何？', '有呕吐吗？'],
          conditions: [
            { severity: 1, diagnosis: '轻微腹泻', criteria: '偶尔软便，精神正常' },
            { severity: 2, diagnosis: '肠胃炎', criteria: '频繁腹泻，精神稍差' },
            { severity: 3, diagnosis: '严重肠胃疾病', criteria: '血便，伴随呕吐，精神萎靡' }
          ]
        },
        {
          name: '食欲不振',
          questions: ['多久没吃东西了？', '喝水吗？', '精神状态如何？', '有呕吐或腹泻吗？'],
          conditions: [
            { severity: 1, diagnosis: '暂时性食欲下降', criteria: '1-2天不吃，精神尚可' },
            { severity: 2, diagnosis: '需要检查', criteria: '2-3天不吃，精神变差' },
            { severity: 3, diagnosis: '需要立即就医', criteria: '3天以上不吃，或不喝水' }
          ]
        },
        {
          name: '精神萎靡',
          questions: ['持续多久了？', '有其他症状吗？', '体温正常吗？', '牙龈颜色？'],
          conditions: [
            { severity: 2, diagnosis: '需要观察', criteria: '短暂精神差，无其他症状' },
            { severity: 3, diagnosis: '需要立即就医', criteria: '持续精神萎靡，伴随其他症状' }
          ]
        },
        {
          name: '排尿异常',
          questions: ['能正常排尿吗？', '尿量如何？', '有血尿吗？', '排尿时痛苦吗？'],
          conditions: [
            { severity: 2, diagnosis: '泌尿系统问题', criteria: '排尿频繁但量少' },
            { severity: 3, diagnosis: '尿闭/泌尿急诊', criteria: '无法排尿，必须立即就医' }
          ]
        }
      ]
    }
  }

  async diagnose(session, history, userMessage) {
    // 构建上下文
    const catInfo = `猫咪信息：${session.cat_name}，${session.breed}，${session.age}岁，${session.gender === 'male' ? '公' : '母'}${session.neutered ? '（已绝育）' : ''}`
    
    const conversationHistory = history.map(h => `${h.role === 'user' ? '用户' : '助手'}：${h.content}`).join('\n')
    
    // 构建系统提示
    const systemPrompt = this.buildSystemPrompt(catInfo)

    // 如果有 OpenAI API，调用 AI
    if (this.openai) {
      try {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.map(h => ({ role: h.role, content: h.content })),
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 500
        })

        return this.parseAIResponse(response.choices[0].message.content, userMessage)
      } catch (error) {
        console.error('OpenAI API error:', error)
      }
    }

    // 降级到基于规则的诊断
    return this.ruleBasedDiagnosis(history, userMessage)
  }

  buildSystemPrompt(catInfo) {
    return `你是一位专业的猫咪健康顾问。你的任务是通过问诊了解猫咪的症状，判断疾病的严重程度，并给出建议。

${catInfo}

## 严重程度分级
- 🟢 轻微(1)：可居家观察，提供护理建议
- 🟡 中等(2)：建议就医，说明可能需要的检查
- 🔴 紧急(3)：立即就医，说明可能的危险

## 问诊原则
1. 每次只问一个问题，避免信息过载
2. 使用通俗易懂的语言
3. 根据回答动态调整追问方向
4. 发现紧急信号（如尿闭、严重呕吐、昏迷等）时及时提醒

## 输出格式
当认为问诊足够充分时，请在回复的最后用以下格式输出诊断结果：
[诊断结果]
严重程度：1/2/3
初步判断：xxx
建议：xxx
[/诊断结果]

如果还需要继续问诊，就不要输出诊断结果块。`
  }

  parseAIResponse(content, userMessage) {
    // 检查是否包含诊断结果
    const resultMatch = content.match(/\[诊断结果\]([\s\S]*?)\[\/诊断结果\]/)
    
    if (resultMatch) {
      const resultBlock = resultMatch[1]
      const severityMatch = resultBlock.match(/严重程度[：:]\s*(\d)/)
      const diagnosisMatch = resultBlock.match(/初步判断[：:]\s*(.+)/)
      const suggestionMatch = resultBlock.match(/建议[：:]\s*(.+)/)
      
      const severity = severityMatch ? parseInt(severityMatch[1]) : 1
      const diagnosis = diagnosisMatch ? diagnosisMatch[1].trim() : '待确诊'
      const suggestion = suggestionMatch ? suggestionMatch[1].trim() : '建议观察'
      
      return {
        message: content.replace(resultMatch[0], '').trim(),
        completed: true,
        severity,
        diagnosis,
        suggestion,
        mainSymptom: userMessage
      }
    }
    
    return {
      message: content,
      completed: false
    }
  }

  ruleBasedDiagnosis(history, userMessage) {
    // 简单的基于规则的诊断逻辑
    const allMessages = history.map(h => h.content).join(' ') + ' ' + userMessage
    
    // 检测紧急关键词
    const emergencyKeywords = ['无法排尿', '尿闭', '昏迷', '抽搐', '呼吸困难', '大量出血', '中毒']
    const urgentKeywords = ['血尿', '血便', '剧烈呕吐', '拒食', '三天不吃', '严重腹泻']
    
    let severity = 1
    let diagnosis = '需要进一步观察'
    let suggestion = '请继续描述症状'
    
    for (const keyword of emergencyKeywords) {
      if (allMessages.includes(keyword)) {
        severity = 3
        diagnosis = `疑似${keyword}相关紧急情况`
        suggestion = '请立即带猫咪去最近的宠物医院急诊！'
        break
      }
    }
    
    if (severity === 1) {
      for (const keyword of urgentKeywords) {
        if (allMessages.includes(keyword)) {
          severity = 2
          diagnosis = `疑似${keyword}相关疾病`
          suggestion = '建议尽快就医检查，不要拖延'
          break
        }
      }
    }
    
    // 检查问诊是否充分
    const questionCount = history.filter(h => h.role === 'assistant' && h.content.includes('？')).length
    
    if (questionCount >= 3 || severity >= 2) {
      return {
        message: `根据您描述的情况，我的初步判断是：\n\n${diagnosis}\n\n建议：${suggestion}`,
        completed: true,
        severity,
        diagnosis,
        suggestion,
        mainSymptom: history.find(h => h.role === 'user')?.content || userMessage
      }
    }
    
    // 继续问诊
    const questions = [
      '请问猫咪精神状态如何？',
      '最近食欲怎么样？',
      '有呕吐或腹泻吗？',
      '症状持续多久了？'
    ]
    
    const nextQuestion = questions[questionCount] || '还有其他症状吗？'
    
    return {
      message: nextQuestion,
      completed: false
    }
  }
}
