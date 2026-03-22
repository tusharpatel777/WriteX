import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link,
  Image,
  Type,
  Trash2,
  ClipboardCopy,
  Upload,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { uploadImage } from '../lib/api'

const headingOptions = [
  { label: 'Paragraph', level: 0 },
  { label: 'Heading 1', level: 1 },
  { label: 'Heading 2', level: 2 },
  { label: 'Heading 3', level: 3 },
]

function ToolbarButton({ onClick, isActive, children, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 sm:p-2 rounded-md transition-colors duration-150 hover:bg-white/10 ${
        isActive ? 'bg-white/15 text-white' : 'text-neutral-400'
      }`}
    >
      {children}
    </button>
  )
}

function ToolbarDivider() {
  return <div className="w-px h-5 sm:h-6 bg-neutral-700 mx-0.5 sm:mx-1 hidden sm:block" />
}

export default function Toolbar({ editor, document, onTitleChange }) {
  const [showHeadingMenu, setShowHeadingMenu] = useState(false)
  const [title, setTitle] = useState('')
  const fileInputRef = useRef(null)

  // Sync local title when document changes (switching docs)
  useEffect(() => {
    setTitle(document?.title ?? '')
  }, [document?._id])

  const setLink = useCallback(() => {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('Enter URL:', previousUrl)
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  const addImageUrl = useCallback(() => {
    if (!editor) return
    const url = window.prompt('Enter image URL:')
    if (url) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }, [editor])

  const handleFileUpload = useCallback(
    async (e) => {
      const file = e.target.files?.[0]
      if (!file || !editor) return
      try {
        const { url } = await uploadImage(file)
        editor.chain().focus().setImage({ src: url }).run()
      } catch {
        // Fallback to base64
        const reader = new FileReader()
        reader.onload = () => {
          editor.chain().focus().setImage({ src: reader.result }).run()
        }
        reader.readAsDataURL(file)
      }
      e.target.value = ''
    },
    [editor],
  )

  const clearDocument = useCallback(() => {
    if (!editor) return
    if (window.confirm('Clear the entire document?')) {
      editor.commands.clearContent()
      localStorage.removeItem('writex-content')
    }
  }, [editor])

  const copyHTML = useCallback(() => {
    if (!editor) return
    navigator.clipboard.writeText(editor.getHTML())
  }, [editor])

  const setTextColor = useCallback(
    (e) => {
      if (!editor) return
      editor.chain().focus().setColor(e.target.value).run()
    },
    [editor],
  )

  if (!editor) return null

  const getCurrentHeading = () => {
    for (let i = 1; i <= 3; i++) {
      if (editor.isActive('heading', { level: i })) return `H${i}`
    }
    return 'Paragraph'
  }

  const setHeading = (level) => {
    if (level === 0) {
      editor.chain().focus().setParagraph().run()
    } else {
      editor.chain().focus().toggleHeading({ level }).run()
    }
    setShowHeadingMenu(false)
  }

  return (
    <div className="sticky top-0 z-40 bg-[#1a1a1a] border-b border-neutral-800">
      {/* Title bar — hidden on mobile since EditorPage shows it */}
      <div className="hidden md:block px-4 py-2 border-b border-neutral-800/50">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            onTitleChange?.(e.target.value)
          }}
          placeholder="Untitled Document"
          className="bg-transparent text-white font-semibold text-lg outline-none w-full placeholder-neutral-600"
        />
      </div>

      {/* Toolbar */}
      <div className="px-2 sm:px-4 py-1.5 sm:py-2 flex items-center gap-0.5 sm:gap-1 overflow-x-auto scrollbar-none">
        {/* Heading Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowHeadingMenu(!showHeadingMenu)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-md text-neutral-400 hover:bg-white/10 transition-colors text-xs sm:text-sm min-w-[70px] sm:min-w-[100px] justify-between"
          >
            <Type size={14} className="sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">{getCurrentHeading()}</span>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {showHeadingMenu && (
            <div className="absolute top-full left-0 mt-1 bg-[#252525] border border-neutral-700 rounded-lg shadow-xl py-1 min-w-[140px] z-50">
              {headingOptions.map((opt) => (
                <button
                  key={opt.level}
                  type="button"
                  onClick={() => setHeading(opt.level)}
                  className="w-full text-left px-3 py-1.5 text-sm text-neutral-300 hover:bg-white/10 transition-colors"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <ToolbarDivider />

        {/* Text Formatting */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
        >
          <Bold size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
        >
          <Italic size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          title="Underline (Ctrl+U)"
        >
          <Underline size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Lists */}
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="Bullet List"
        >
          <List size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="Numbered List"
        >
          <ListOrdered size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarDivider />

        {/* Text Color */}
        <div className="flex items-center gap-1 shrink-0">
          <label
            title="Text Color"
            className="relative p-1.5 sm:p-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
          >
            <input
              type="color"
              onInput={setTextColor}
              defaultValue="#ffffff"
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
            />
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-xs sm:text-sm font-bold text-neutral-400">A</span>
              <div
                className="w-3 sm:w-4 h-0.5 sm:h-1 rounded-full"
                style={{ backgroundColor: editor.getAttributes('textStyle').color || '#ffffff' }}
              />
            </div>
          </label>
        </div>

        <ToolbarDivider />

        {/* Link & Image */}
        <ToolbarButton
          onClick={setLink}
          isActive={editor.isActive('link')}
          title="Add Link"
        >
          <Link size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarButton onClick={addImageUrl} title="Insert Image via URL">
          <Image size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => fileInputRef.current?.click()}
          title="Upload Image"
        >
          <Upload size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Spacer */}
        <div className="flex-1 min-w-2" />

        {/* Actions */}
        <ToolbarButton onClick={copyHTML} title="Copy HTML">
          <ClipboardCopy size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>

        <ToolbarButton onClick={clearDocument} title="Clear Document">
          <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" />
        </ToolbarButton>
      </div>
    </div>
  )
}
