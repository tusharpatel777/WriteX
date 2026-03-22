import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Placeholder from '@tiptap/extension-placeholder'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import Toolbar from './Toolbar'
import { uploadImage, updateDocument } from '../lib/api'

const STORAGE_KEY = 'writex-content'

const Editor = forwardRef(function Editor({ document, onTitleChange }, ref) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const saveTimerRef = useRef(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Link.configure({
        openOnClick: true,
        autolink: true,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
      }),
      TextStyle,
      Color,
      Placeholder.configure({
        placeholder: 'Start writing...',
      }),
    ],
    content: '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      // Always save to localStorage as fallback
      localStorage.setItem(STORAGE_KEY, html)
      // Debounced save to MongoDB
      if (document?._id) {
        clearTimeout(saveTimerRef.current)
        saveTimerRef.current = setTimeout(() => {
          updateDocument(document._id, { content: html }).catch(() => {})
        }, 1000)
      }
    },
    editorProps: {
      attributes: {
        class: 'tiptap',
      },
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files
        if (files?.length) {
          const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'))
          if (imageFiles.length) {
            event.preventDefault()
            imageFiles.forEach((file) => handleImageUpload(file, view, event))
            return true
          }
        }
        return false
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items
        if (items) {
          for (const item of items) {
            if (item.type.startsWith('image/')) {
              event.preventDefault()
              const file = item.getAsFile()
              if (file) handleImageUpload(file, view, event)
              return true
            }
          }
        }
        return false
      },
    },
  })

  // Load content when document changes
  useEffect(() => {
    if (!editor) return
    if (document?._id) {
      // MongoDB document — use its content (even if empty string)
      editor.commands.setContent(document.content || '')
    } else {
      // No document selected — fallback to localStorage
      const saved = localStorage.getItem(STORAGE_KEY)
      editor.commands.setContent(
        saved || '<h1>Welcome to WriteX</h1><p>Start writing your document here...</p>',
      )
    }
  }, [document?._id, editor])

  // Expose editor instance to parent via ref
  useImperativeHandle(ref, () => editor, [editor])

  const handleImageUpload = useCallback(
    async (file) => {
      if (!editor) return
      setUploading(true)
      try {
        const { url } = await uploadImage(file)
        editor.chain().focus().setImage({ src: url }).run()
      } catch {
        // Fallback: insert as base64
        const reader = new FileReader()
        reader.onload = () => {
          editor.chain().focus().setImage({ src: reader.result }).run()
        }
        reader.readAsDataURL(file)
      } finally {
        setUploading(false)
      }
    },
    [editor],
  )

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragging(false)
      const files = e.dataTransfer?.files
      if (files?.length) {
        Array.from(files)
          .filter((f) => f.type.startsWith('image/'))
          .forEach((file) => handleImageUpload(file))
      }
    },
    [handleImageUpload],
  )

  return (
    <div
      className="flex-1 min-h-screen bg-[#0f0f0f] relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Toolbar editor={editor} document={document} onTitleChange={onTitleChange} />

      <div className="max-w-4xl mx-auto">
        <EditorContent editor={editor} />
      </div>

      {/* Drag overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-purple-500/10 border-2 border-dashed border-purple-500/50 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-[#1a1a1a] px-6 py-4 rounded-xl border border-purple-500/30 shadow-2xl">
            <p className="text-purple-300 text-lg font-medium">Drop image here to upload</p>
            <p className="text-neutral-500 text-sm mt-1">Uploads to Cloudinary automatically</p>
          </div>
        </div>
      )}

      {/* Upload indicator */}
      {uploading && (
        <div className="fixed bottom-6 right-6 bg-[#1a1a1a] border border-neutral-700 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50">
          <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-neutral-300">Uploading image...</span>
        </div>
      )}
    </div>
  )
})

export default Editor
