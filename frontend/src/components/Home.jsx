import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getDocuments, createDocument, deleteDocument } from '../lib/api'
import {
  FilePlus,
  FileText,
  Trash2,
  Clock,
  Sparkles,
  PenLine,
  LogOut,
  User,
} from 'lucide-react'

export default function Home() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [hoveredId, setHoveredId] = useState(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      const docs = await getDocuments()
      setDocuments(docs)
    } catch {
      setDocuments([])
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    try {
      const doc = await createDocument({ title: 'Untitled Document' })
      navigate(`/doc/${doc._id}`)
    } catch (err) {
      console.error('Failed to create:', err)
    }
  }

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!window.confirm('Delete this document?')) return
    try {
      await deleteDocument(id)
      setDocuments((prev) => prev.filter((d) => d._id !== id))
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now - date
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const getPreviewText = (doc) => {
    if (!doc.content) return 'Empty document'
    // Strip HTML tags for preview
    const text = doc.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    return text.length > 100 ? text.slice(0, 100) + '...' : text || 'Empty document'
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      {/* Animated background gradients */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/8 blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-600/8 blur-[120px] animate-pulse [animation-delay:2s]" />
        <div className="absolute top-[40%] right-[20%] w-[400px] h-[400px] rounded-full bg-pink-600/5 blur-[100px] animate-pulse [animation-delay:4s]" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
        {/* User nav */}
        <nav className="flex items-center justify-between sm:justify-end mb-4 sm:mb-6">
          <h2 className="text-white font-semibold text-lg sm:hidden">WriteX</h2>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] backdrop-blur-sm">
              <div className="w-6 sm:w-7 h-6 sm:h-7 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <User size={12} className="sm:w-3.5 sm:h-3.5 text-white" />
              </div>
              <span className="text-neutral-300 text-xs sm:text-sm max-w-[80px] sm:max-w-none truncate">{user?.name}</span>
            </div>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.08] text-neutral-400 hover:text-red-400 hover:border-red-500/20 hover:bg-red-500/5 backdrop-blur-sm text-xs sm:text-sm transition-all"
            >
              <LogOut size={14} className="sm:w-[15px] sm:h-[15px]" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </nav>

        {/* Header */}
        <header className="text-center mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-purple-300 text-xs sm:text-sm mb-4 sm:mb-6 backdrop-blur-sm">
            <Sparkles size={12} className="sm:w-3.5 sm:h-3.5" />
            AI-Powered Writing
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-3 sm:mb-4 tracking-tight">
            Write<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">X</span>
          </h1>
          <p className="text-neutral-500 text-sm sm:text-lg max-w-md mx-auto px-4">
            Your modern, dark-first document editor with AI superpowers
          </p>

          {/* Create button */}
          <button
            onClick={handleCreate}
            className="mt-6 sm:mt-8 group inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-8 py-3 sm:py-4 rounded-2xl border border-white/[0.12] bg-white/[0.05] backdrop-blur-xl text-white font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 hover:bg-white/[0.1] hover:border-purple-400/30 hover:shadow-[0_8px_32px_rgba(139,92,246,0.15)] active:scale-95"
          >
            <FilePlus size={20} className="sm:w-[22px] sm:h-[22px] text-purple-400 group-hover:text-purple-300 transition-colors" />
            New Document
          </button>
        </header>

        {/* Documents Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
              <PenLine size={32} className="text-neutral-600" />
            </div>
            <p className="text-neutral-500 text-lg">No documents yet</p>
            <p className="text-neutral-700 text-sm mt-1">Create your first document to get started</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-white text-lg sm:text-xl font-semibold">Your Documents</h2>
              <span className="text-neutral-600 text-xs sm:text-sm">{documents.length} document{documents.length !== 1 ? 's' : ''}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {documents.map((doc, index) => (
                <div
                  key={doc._id}
                  onClick={() => navigate(`/doc/${doc._id}`)}
                  onMouseEnter={() => setHoveredId(doc._id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className="group relative cursor-pointer"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  {/* Glow effect on hover */}
                  <div className={`absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-purple-600/50 to-blue-600/50 blur-lg transition-opacity duration-500 ${
                    hoveredId === doc._id ? 'opacity-40' : 'opacity-0'
                  }`} />

                  {/* Card */}
                  <div className="relative rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-4 sm:p-6 transition-all duration-300 group-hover:border-white/[0.15] group-hover:bg-white/[0.06] group-hover:translate-y-[-4px] group-hover:shadow-2xl animate-[fadeInUp_0.5s_ease-out_both]">
                    {/* Card header */}
                    <div className="flex items-start justify-between mb-3 sm:mb-4">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/[0.08] flex items-center justify-center group-hover:from-purple-500/30 group-hover:to-blue-500/30 transition-colors shrink-0">
                          <FileText size={16} className="sm:w-[18px] sm:h-[18px] text-purple-300" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-white font-medium text-sm sm:text-base truncate">
                            {doc.title || 'Untitled'}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Clock size={11} className="sm:w-3 sm:h-3 text-neutral-600 shrink-0" />
                            <span className="text-neutral-600 text-xs">
                              {formatDate(doc.lastModified || doc.updatedAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Delete button — always visible on mobile (touch) */}
                      <button
                        onClick={(e) => handleDelete(e, doc._id)}
                        className={`p-2 rounded-lg transition-all duration-200 shrink-0 ml-2
                          md:opacity-0 md:group-hover:opacity-100
                          opacity-60
                          bg-red-500/10 text-red-400 hover:bg-red-500/20`}
                      >
                        <Trash2 size={14} className="sm:w-[15px] sm:h-[15px]" />
                      </button>
                    </div>

                    {/* Preview text */}
                    <p className="text-neutral-500 text-sm leading-relaxed line-clamp-3 min-h-[3.75rem]">
                      {getPreviewText(doc)}
                    </p>

                    {/* Bottom border gradient */}
                    <div className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
