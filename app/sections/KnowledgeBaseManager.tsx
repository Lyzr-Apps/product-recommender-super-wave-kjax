'use client'

import { useState, useEffect, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { uploadAndTrainDocument, getDocuments, deleteDocuments } from '@/lib/ragKnowledgeBase'
import type { RAGDocument } from '@/lib/ragKnowledgeBase'
import { FiUpload, FiTrash2, FiFile, FiLoader, FiAlertCircle, FiCheckCircle } from 'react-icons/fi'

const RAG_ID = '69a279f900c2d274880f6c75'
const ACCEPTED = '.pdf,.docx,.txt'

interface KnowledgeBaseManagerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function KnowledgeBaseManager({ open, onOpenChange }: KnowledgeBaseManagerProps) {
  const [documents, setDocuments] = useState<RAGDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [statusType, setStatusType] = useState<'success' | 'error' | ''>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      loadDocuments()
    }
  }, [open])

  const loadDocuments = async () => {
    setLoading(true)
    const result = await getDocuments(RAG_ID)
    if (result.success && Array.isArray(result.documents)) {
      setDocuments(result.documents)
    }
    setLoading(false)
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setStatusMsg('')
    setStatusType('')
    const result = await uploadAndTrainDocument(RAG_ID, file)
    if (result.success) {
      setStatusMsg(`"${file.name}" uploaded and training started.`)
      setStatusType('success')
      await loadDocuments()
    } else {
      setStatusMsg(result.error ?? 'Upload failed.')
      setStatusType('error')
    }
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async (fileName: string) => {
    setLoading(true)
    setStatusMsg('')
    setStatusType('')
    const result = await deleteDocuments(RAG_ID, [fileName])
    if (result.success) {
      setStatusMsg(`"${fileName}" deleted.`)
      setStatusType('success')
      setDocuments(prev => prev.filter(d => d.fileName !== fileName))
    } else {
      setStatusMsg(result.error ?? 'Delete failed.')
      setStatusType('error')
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-[hsl(160,30%,99%)] border-[hsl(160,28%,88%)]">
        <DialogHeader>
          <DialogTitle className="text-[hsl(160,35%,8%)]">Knowledge Base</DialogTitle>
          <DialogDescription className="text-[hsl(160,25%,40%)]">
            Upload product catalog documents (PDF, DOCX, TXT) to enhance recommendations.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Upload Area */}
          <div
            className="border-2 border-dashed border-[hsl(160,28%,88%)] rounded-[0.875rem] p-6 text-center cursor-pointer hover:border-[hsl(160,85%,35%)] transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED}
              onChange={handleUpload}
              className="hidden"
            />
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <FiLoader className="w-8 h-8 text-[hsl(160,85%,35%)] animate-spin" />
                <span className="text-sm text-[hsl(160,25%,40%)]">Uploading and training...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <FiUpload className="w-8 h-8 text-[hsl(160,25%,40%)]" />
                <span className="text-sm text-[hsl(160,25%,40%)]">Click to upload a file</span>
                <span className="text-xs text-[hsl(160,25%,40%)]/60">PDF, DOCX, or TXT</span>
              </div>
            )}
          </div>

          {/* Status */}
          {statusMsg && (
            <div className={`flex items-center gap-2 p-3 rounded-lg text-sm ${statusType === 'success' ? 'bg-[hsl(160,40%,94%)] text-[hsl(160,85%,30%)]' : 'bg-red-50 text-[hsl(0,84%,60%)]'}`}>
              {statusType === 'success' ? <FiCheckCircle className="w-4 h-4 flex-shrink-0" /> : <FiAlertCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Document List */}
          <div>
            <h4 className="text-sm font-medium text-[hsl(160,35%,8%)] mb-2">Uploaded Documents</h4>
            {loading ? (
              <div className="flex items-center justify-center py-6">
                <FiLoader className="w-5 h-5 text-[hsl(160,85%,35%)] animate-spin" />
              </div>
            ) : documents.length === 0 ? (
              <p className="text-sm text-[hsl(160,25%,40%)] py-4 text-center">No documents uploaded yet.</p>
            ) : (
              <ul className="space-y-2 max-h-48 overflow-y-auto">
                {documents.map((doc, i) => (
                  <li key={doc.id ?? i} className="flex items-center justify-between p-2.5 rounded-lg bg-[hsl(160,40%,94%)]/40 border border-[hsl(160,28%,88%)]/50">
                    <div className="flex items-center gap-2 min-w-0">
                      <FiFile className="w-4 h-4 text-[hsl(160,85%,35%)] flex-shrink-0" />
                      <span className="text-sm text-[hsl(160,35%,8%)] truncate">{doc.fileName}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(doc.fileName)}
                      className="text-[hsl(0,84%,60%)] hover:text-[hsl(0,84%,50%)] hover:bg-red-50 flex-shrink-0 h-8 w-8 p-0"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
