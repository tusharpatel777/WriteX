import { Router } from 'express'
import Document from '../models/Document.js'
import { auth } from '../middleware/auth.js'

const router = Router()

// All routes require auth
router.use(auth)

// Get all documents for current user
router.get('/', async (req, res) => {
  try {
    const docs = await Document.find({ user: req.user._id })
      .select('title lastModified createdAt')
      .sort({ lastModified: -1 })
    res.json(docs)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get single document (only if owned by user)
router.get('/:id', async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user._id })
    if (!doc) return res.status(404).json({ error: 'Document not found' })
    res.json(doc)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Create new document
router.post('/', async (req, res) => {
  try {
    const doc = await Document.create({
      title: req.body.title || 'Untitled Document',
      content: req.body.content || '',
      user: req.user._id,
    })
    res.status(201).json(doc)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Update document (only if owned by user)
router.put('/:id', async (req, res) => {
  try {
    const update = { lastModified: Date.now() }
    if (req.body.title !== undefined) update.title = req.body.title
    if (req.body.content !== undefined) update.content = req.body.content

    const doc = await Document.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      update,
      { new: true },
    )
    if (!doc) return res.status(404).json({ error: 'Document not found' })
    res.json(doc)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Delete document (only if owned by user)
router.delete('/:id', async (req, res) => {
  try {
    const doc = await Document.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    if (!doc) return res.status(404).json({ error: 'Document not found' })
    res.json({ message: 'Document deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
