import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Editor from './Editor'
import Sidebar from './Sidebar'
import AIPanel from './AIPanel'
import { Sparkles, Menu } from 'lucide-react'
import {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
} from '../lib/api'

export default function EditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [documents, setDocuments] = useState([])
  const [activeDoc, setActiveDoc] = useState(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [aiPanelOpen, setAiPanelOpen] = useState(false)
  const editorRef = useRef(null)

  useEffect(() => {
    loadDocuments()
  }, [])

  useEffect(() => {
    if (id) {
      getDocument(id)
        .then((doc) => setActiveDoc(doc))
        .catch(() => navigate('/'))
    }
  }, [id, navigate])

  // Close mobile sidebar when route changes
  useEffect(() => {
    setMobileSidebarOpen(false)
  }, [id])

  const loadDocuments = async () => {
    try {
      const docs = await getDocuments()
      setDocuments(docs)
    } catch {
      setDocuments([])
    }
  }

  const handleSelect = (docId) => {
    navigate(`/doc/${docId}`)
  }

  const handleCreate = async () => {
    try {
      const doc = await createDocument({ title: 'Untitled Document' })
      setDocuments((prev) => [doc, ...prev])
      navigate(`/doc/${doc._id}`)
    } catch (err) {
      console.error('Failed to create:', err)
    }
  }

  const handleDelete = async (docId) => {
    if (!window.confirm('Delete this document?')) return
    try {
      await deleteDocument(docId)
      setDocuments((prev) => prev.filter((d) => d._id !== docId))
      if (id === docId) navigate('/')
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const handleTitleChange = useCallback(
    (title) => {
      setActiveDoc((prev) => (prev ? { ...prev, title } : prev))
      setDocuments((prev) =>
        prev.map((d) => (d._id === id ? { ...d, title } : d)),
      )
      if (id) {
        updateDocument(id, { title }).catch(() => {})
      }
    },
    [id],
  )

  return (
    <div className="flex h-screen bg-[#0f0f0f] overflow-hidden">
      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar — hidden on mobile unless toggled */}
      <div className={`
        fixed md:relative z-50 md:z-auto h-full
        transition-transform duration-300 ease-in-out
        ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <Sidebar
          documents={documents}
          activeDocId={id}
          onSelect={handleSelect}
          onCreate={handleCreate}
          onDelete={handleDelete}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onGoHome={() => navigate('/')}
        />
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="flex items-center md:hidden px-3 py-2 bg-[#1a1a1a] border-b border-neutral-800">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-white/10 text-neutral-400 transition-colors"
          >
            <Menu size={20} />
          </button>
          <span className="ml-2 text-white font-semibold text-sm truncate">
            {activeDoc?.title || 'WriteX'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Editor
            ref={editorRef}
            document={activeDoc}
            onTitleChange={handleTitleChange}
          />
        </div>
      </div>

      {/* AI Panel Toggle */}
      <button
        onClick={() => setAiPanelOpen(!aiPanelOpen)}
        className={`fixed bottom-4 right-4 md:bottom-6 md:right-6 z-50 p-3 rounded-full shadow-2xl transition-all duration-200 ${
          aiPanelOpen
            ? 'bg-purple-600 text-white scale-0 opacity-0'
            : 'bg-purple-600 hover:bg-purple-500 text-white scale-100 opacity-100'
        }`}
        title="AI Assistant"
      >
        <Sparkles size={20} />
      </button>

      {/* AI Panel */}
      {aiPanelOpen && (
        <AIPanel
          editor={editorRef.current}
          isOpen={aiPanelOpen}
          onClose={() => setAiPanelOpen(false)}
        />
      )}
    </div>
  )
}
