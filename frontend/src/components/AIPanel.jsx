import { useState } from 'react'
import {
  Sparkles,
  Wand2,
  Minimize2,
  Maximize2,
  CheckCircle,
  Type,
  MessageSquare,
  X,
  Loader2,
} from 'lucide-react'
import {
  aiImprove,
  aiShorten,
  aiExpand,
  aiFixGrammar,
  aiChangeTone,
  aiGenerate,
} from '../lib/api'

const tones = ['professional', 'casual', 'friendly', 'formal', 'persuasive', 'academic']

export default function AIPanel({ editor, isOpen, onClose }) {
  const [loading, setLoading] = useState(false)
  const [generatePrompt, setGeneratePrompt] = useState('')
  const [selectedTone, setSelectedTone] = useState('professional')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  if (!isOpen) return null

  const getSelectedText = () => {
    if (!editor) return ''
    const { from, to } = editor.state.selection
    return editor.state.doc.textBetween(from, to, ' ')
  }

  const handleAction = async (action) => {
    setError('')
    setResult('')
    const text = getSelectedText()

    if (!text && action !== 'generate') {
      setError('Select some text in the editor first')
      return
    }

    setLoading(true)
    try {
      let response
      switch (action) {
        case 'improve':
          response = await aiImprove(text)
          break
        case 'shorten':
          response = await aiShorten(text)
          break
        case 'expand':
          response = await aiExpand(text)
          break
        case 'fix-grammar':
          response = await aiFixGrammar(text)
          break
        case 'change-tone':
          response = await aiChangeTone(text, selectedTone)
          break
        case 'generate':
          if (!generatePrompt.trim()) {
            setError('Enter a prompt first')
            setLoading(false)
            return
          }
          response = await aiGenerate(generatePrompt)
          break
      }
      setResult(response.result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const insertResult = () => {
    if (!editor || !result) return
    const { from, to } = editor.state.selection
    if (from !== to) {
      editor.chain().focus().deleteRange({ from, to }).insertContentAt(from, result).run()
    } else {
      editor.chain().focus().insertContent(result).run()
    }
    setResult('')
  }

  return (
    <>
      {/* Mobile overlay backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-40 md:hidden"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed inset-0 md:relative md:inset-auto z-50 md:z-auto w-full md:w-80 h-full bg-[#141414] border-l border-neutral-800 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 shrink-0">
          <div className="flex items-center gap-2 text-white font-medium">
            <Sparkles size={18} className="text-purple-400" />
            AI Assistant
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/10 text-neutral-400 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Quick Actions */}
          <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium">
            Quick Actions
          </p>
          <p className="text-xs text-neutral-600 mb-2">Select text in editor, then click:</p>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
            <button
              onClick={() => handleAction('improve')}
              disabled={loading}
              className="flex items-center gap-2 md:gap-3 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-sm transition-colors disabled:opacity-50"
            >
              <Wand2 size={16} className="text-blue-400 shrink-0" />
              <span className="truncate">Improve Writing</span>
            </button>

            <button
              onClick={() => handleAction('fix-grammar')}
              disabled={loading}
              className="flex items-center gap-2 md:gap-3 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-sm transition-colors disabled:opacity-50"
            >
              <CheckCircle size={16} className="text-green-400 shrink-0" />
              <span className="truncate">Fix Grammar</span>
            </button>

            <button
              onClick={() => handleAction('shorten')}
              disabled={loading}
              className="flex items-center gap-2 md:gap-3 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-sm transition-colors disabled:opacity-50"
            >
              <Minimize2 size={16} className="text-yellow-400 shrink-0" />
              <span className="truncate">Make Shorter</span>
            </button>

            <button
              onClick={() => handleAction('expand')}
              disabled={loading}
              className="flex items-center gap-2 md:gap-3 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-sm transition-colors disabled:opacity-50"
            >
              <Maximize2 size={16} className="text-orange-400 shrink-0" />
              <span className="truncate">Make Longer</span>
            </button>
          </div>

          {/* Change Tone */}
          <div className="pt-2">
            <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium mb-2">
              Change Tone
            </p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tones.map((tone) => (
                <button
                  key={tone}
                  onClick={() => setSelectedTone(tone)}
                  className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                    selectedTone === tone
                      ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                      : 'bg-white/5 text-neutral-400 hover:bg-white/10 border border-transparent'
                  }`}
                >
                  {tone}
                </button>
              ))}
            </div>
            <button
              onClick={() => handleAction('change-tone')}
              disabled={loading}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 text-sm transition-colors disabled:opacity-50"
            >
              <Type size={16} className="text-purple-400" />
              Apply {selectedTone} tone
            </button>
          </div>

          {/* Generate Content */}
          <div className="pt-2">
            <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium mb-2">
              Generate Content
            </p>
            <textarea
              value={generatePrompt}
              onChange={(e) => setGeneratePrompt(e.target.value)}
              placeholder="Describe what you want to write..."
              rows={3}
              className="w-full bg-white/5 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-neutral-600 resize-none focus:outline-none focus:border-purple-500/50 transition-colors"
            />
            <button
              onClick={() => handleAction('generate')}
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <MessageSquare size={16} />}
              Generate
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="space-y-2">
              <p className="text-xs text-neutral-500 uppercase tracking-wide font-medium">
                Result
              </p>
              <div className="p-3 rounded-lg bg-white/5 border border-neutral-700 text-neutral-300 text-sm max-h-48 md:max-h-60 overflow-y-auto whitespace-pre-wrap">
                {result}
              </div>
              <button
                onClick={insertResult}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition-colors"
              >
                <CheckCircle size={16} />
                Insert into Document
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex items-center justify-center gap-2 py-4 text-neutral-400 text-sm">
              <Loader2 size={18} className="animate-spin" />
              AI is thinking...
            </div>
          )}
        </div>
      </div>
    </>
  )
}
