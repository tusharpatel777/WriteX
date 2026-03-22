import { Router } from 'express'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { auth } from '../middleware/auth.js'
import dotenv from 'dotenv'

dotenv.config()

const router = Router()

// All routes require auth
router.use(auth)

let genAI = null
let model = null

function getModel() {
  if (!model && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
  }
  return model
}

// AI: Improve writing
router.post('/improve', async (req, res) => {
  try {
    const ai = getModel()
    if (!ai) return res.status(400).json({ error: 'GEMINI_API_KEY not configured' })

    const { text } = req.body
    if (!text) return res.status(400).json({ error: 'No text provided' })

    const result = await ai.generateContent(
      `Improve the following text. Make it clearer, more professional, and well-structured. Keep the same meaning and tone. Return ONLY the improved text, no explanations:\n\n${text}`,
    )
    const response = result.response.text()
    res.json({ result: response })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// AI: Make shorter
router.post('/shorten', async (req, res) => {
  try {
    const ai = getModel()
    if (!ai) return res.status(400).json({ error: 'GEMINI_API_KEY not configured' })

    const { text } = req.body
    if (!text) return res.status(400).json({ error: 'No text provided' })

    const result = await ai.generateContent(
      `Make the following text shorter and more concise while keeping the key points. Return ONLY the shortened text, no explanations:\n\n${text}`,
    )
    const response = result.response.text()
    res.json({ result: response })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// AI: Make longer / expand
router.post('/expand', async (req, res) => {
  try {
    const ai = getModel()
    if (!ai) return res.status(400).json({ error: 'GEMINI_API_KEY not configured' })

    const { text } = req.body
    if (!text) return res.status(400).json({ error: 'No text provided' })

    const result = await ai.generateContent(
      `Expand and elaborate on the following text. Add more detail, examples, and depth while keeping the same tone. Return ONLY the expanded text, no explanations:\n\n${text}`,
    )
    const response = result.response.text()
    res.json({ result: response })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// AI: Fix grammar & spelling
router.post('/fix-grammar', async (req, res) => {
  try {
    const ai = getModel()
    if (!ai) return res.status(400).json({ error: 'GEMINI_API_KEY not configured' })

    const { text } = req.body
    if (!text) return res.status(400).json({ error: 'No text provided' })

    const result = await ai.generateContent(
      `Fix all grammar, spelling, and punctuation errors in the following text. Return ONLY the corrected text, no explanations:\n\n${text}`,
    )
    const response = result.response.text()
    res.json({ result: response })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// AI: Change tone
router.post('/change-tone', async (req, res) => {
  try {
    const ai = getModel()
    if (!ai) return res.status(400).json({ error: 'GEMINI_API_KEY not configured' })

    const { text, tone } = req.body
    if (!text) return res.status(400).json({ error: 'No text provided' })

    const validTones = ['professional', 'casual', 'friendly', 'formal', 'persuasive', 'academic']
    const selectedTone = validTones.includes(tone) ? tone : 'professional'

    const result = await ai.generateContent(
      `Rewrite the following text in a ${selectedTone} tone. Return ONLY the rewritten text, no explanations:\n\n${text}`,
    )
    const response = result.response.text()
    res.json({ result: response })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// AI: Generate content from prompt
router.post('/generate', async (req, res) => {
  try {
    const ai = getModel()
    if (!ai) return res.status(400).json({ error: 'GEMINI_API_KEY not configured' })

    const { prompt } = req.body
    if (!prompt) return res.status(400).json({ error: 'No prompt provided' })

    const result = await ai.generateContent(
      `Write content based on this prompt. Return well-formatted text ready to insert into a document. Use proper paragraphs. Return ONLY the content, no meta-commentary:\n\n${prompt}`,
    )
    const response = result.response.text()
    res.json({ result: response })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
