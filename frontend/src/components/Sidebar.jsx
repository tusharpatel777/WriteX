import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FilePlus, Trash2, FileText, ChevronLeft, ChevronRight, Home, LogOut, User } from 'lucide-react'

export default function Sidebar({ documents, activeDocId, onSelect, onCreate, onDelete, collapsed, onToggle, onGoHome }) {
  const [hoveredId, setHoveredId] = useState(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div
      className={`h-screen bg-[#141414] border-r border-neutral-800 flex flex-col transition-all duration-200 ${
        collapsed ? 'w-12' : 'w-64'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-neutral-800">
        {!collapsed && (
          <button
            onClick={onGoHome}
            className="text-white font-semibold text-lg tracking-tight hover:text-purple-300 transition-colors"
          >
            WriteX
          </button>
        )}
        {collapsed && (
          <button
            onClick={onGoHome}
            className="p-1 rounded hover:bg-white/10 text-neutral-400 transition-colors"
            title="Home"
          >
            <Home size={18} />
          </button>
        )}
        {!collapsed && (
          <button
            onClick={onToggle}
            className="p-1 rounded hover:bg-white/10 text-neutral-400 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        {collapsed && (
          <button
            onClick={onToggle}
            className="p-1 rounded hover:bg-white/10 text-neutral-400 transition-colors mt-1"
          >
            <ChevronRight size={18} />
          </button>
        )}
      </div>

      {/* New Document */}
      {!collapsed && (
        <div className="p-3">
          <button
            onClick={onCreate}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-sm transition-colors"
          >
            <FilePlus size={16} />
            New Document
          </button>
        </div>
      )}
      {collapsed && (
        <div className="p-2 flex justify-center">
          <button
            onClick={onCreate}
            className="p-2 rounded hover:bg-white/10 text-neutral-400 transition-colors"
            title="New Document"
          >
            <FilePlus size={18} />
          </button>
        </div>
      )}

      {/* Document List */}
      <div className="flex-1 overflow-y-auto">
        {documents.map((doc) => (
          <div
            key={doc._id}
            onMouseEnter={() => setHoveredId(doc._id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => onSelect(doc._id)}
            className={`flex items-center gap-2 px-3 py-2 mx-2 my-0.5 rounded-lg cursor-pointer transition-colors text-sm ${
              activeDocId === doc._id
                ? 'bg-white/10 text-white'
                : 'text-neutral-400 hover:bg-white/5 hover:text-neutral-200'
            } ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <FileText size={16} className="shrink-0" />
            {!collapsed && (
              <>
                <span className="truncate flex-1">
                  {doc.title || 'Untitled'}
                </span>
                {hoveredId === doc._id && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete(doc._id)
                    }}
                    className="p-1 rounded hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </>
            )}
          </div>
        ))}
        {documents.length === 0 && !collapsed && (
          <p className="text-neutral-600 text-xs text-center mt-8 px-4">
            No documents yet. Create one to get started.
          </p>
        )}
      </div>

      {/* User section at bottom */}
      <div className="border-t border-neutral-800 p-3">
        {!collapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shrink-0">
                <User size={14} className="text-white" />
              </div>
              <span className="text-neutral-400 text-sm truncate">{user?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded hover:bg-red-500/10 text-neutral-500 hover:text-red-400 transition-colors shrink-0"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="w-full flex justify-center p-1.5 rounded hover:bg-red-500/10 text-neutral-500 hover:text-red-400 transition-colors"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
