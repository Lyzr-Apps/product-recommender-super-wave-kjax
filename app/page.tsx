'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { FiMenu, FiSettings, FiCpu } from 'react-icons/fi'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import Sidebar from './sections/Sidebar'
import type { Conversation } from './sections/Sidebar'
import ChatArea from './sections/ChatArea'
import type { Message } from './sections/ChatArea'
import KnowledgeBaseManager from './sections/KnowledgeBaseManager'

const AGENT_ID = '69a27a14fc94455e7546bdd6'
const RAG_ID = '69a279f900c2d274880f6c75'

const STORAGE_KEY = 'smart-product-advisor-convos'

const SAMPLE_MESSAGES: Message[] = [
  {
    id: 'sample-1',
    role: 'user',
    content: 'I need a project management tool under $20/month for a small team',
    timestamp: Date.now() - 120000,
  },
  {
    id: 'sample-2',
    role: 'agent',
    content: 'Great question! Based on your requirements for an affordable project management tool for small teams, here are my top recommendations. Each offers excellent value under your $20/month budget with features tailored for collaborative teamwork.',
    responseType: 'recommendations',
    products: [
      {
        name: 'Trello',
        price: '$5/user/mo',
        category: 'Project Management',
        description: 'Visual project management with Kanban boards, perfect for small teams needing simple task tracking.',
        keyFeatures: ['Kanban boards', 'Power-Ups', 'Automation (Butler)', 'Mobile app', 'Team templates'],
        fitReasoning: 'Trello is ideal for small teams because of its intuitive drag-and-drop interface and affordable per-user pricing.',
        fitScore: 9,
      },
      {
        name: 'Asana Basic',
        price: '$10.99/user/mo',
        category: 'Project Management',
        description: 'Full-featured project management with timeline, board, and list views for growing teams.',
        keyFeatures: ['Timeline view', 'Custom fields', 'Forms', 'Rules automation', '100+ integrations'],
        fitReasoning: 'Asana provides more advanced project tracking features while remaining affordable for small teams.',
        fitScore: 8,
      },
      {
        name: 'Notion',
        price: '$8/user/mo',
        category: 'Productivity Suite',
        description: 'All-in-one workspace combining notes, docs, databases, and project management.',
        keyFeatures: ['Databases', 'Templates', 'Wiki', 'API access', 'Real-time collaboration'],
        fitReasoning: 'Notion offers exceptional versatility, letting your team manage projects and documentation in one place.',
        fitScore: 8,
      },
    ],
    comparison: null,
    timestamp: Date.now() - 60000,
  },
]

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[hsl(160,35%,96%)] text-[hsl(160,35%,8%)]">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-[hsl(160,25%,40%)] mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[hsl(160,85%,35%)] text-white rounded-[0.875rem] text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

interface ConversationData {
  id: string
  title: string
  messages: Message[]
  createdAt: number
}

function loadConversations(): ConversationData[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveConversations(convos: ConversationData[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(convos))
  } catch {}
}

export default function Page() {
  const [conversations, setConversations] = useState<ConversationData[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [kbOpen, setKbOpen] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const saved = loadConversations()
    setConversations(saved)
    if (saved.length > 0) {
      setActiveId(saved[0].id)
    }
  }, [])

  useEffect(() => {
    if (mounted) {
      saveConversations(conversations)
    }
  }, [conversations, mounted])

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null
  const currentMessages = sampleMode ? SAMPLE_MESSAGES : (activeConversation?.messages ?? [])

  const handleNewChat = useCallback(() => {
    const newId = generateId()
    const newConvo: ConversationData = {
      id: newId,
      title: 'New conversation',
      messages: [],
      createdAt: Date.now(),
    }
    setConversations((prev) => [newConvo, ...prev])
    setActiveId(newId)
    setSidebarOpen(false)
    if (sampleMode) setSampleMode(false)
  }, [sampleMode])

  const handleSelectConversation = useCallback((id: string) => {
    setActiveId(id)
    setSidebarOpen(false)
    if (sampleMode) setSampleMode(false)
  }, [sampleMode])

  const handleDeleteConversation = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id))
    if (activeId === id) {
      setActiveId(null)
    }
  }, [activeId])

  const handleSendMessage = useCallback(async (text: string) => {
    if (sampleMode) setSampleMode(false)

    let convId = activeId
    if (!convId) {
      const newId = generateId()
      const newConvo: ConversationData = {
        id: newId,
        title: text.slice(0, 50),
        messages: [],
        createdAt: Date.now(),
      }
      setConversations((prev) => [newConvo, ...prev])
      setActiveId(newId)
      convId = newId
    }

    const userMsg: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    }

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c
        return {
          ...c,
          messages: [...c.messages, userMsg],
          title: c.messages.length === 0 ? text.slice(0, 50) : c.title,
        }
      })
    )

    setLoading(true)
    setActiveAgentId(AGENT_ID)
    try {
      const result = await callAIAgent(text, AGENT_ID, { session_id: convId })
      let messageText = ''
      let products: any[] = []
      let comparison: any = null
      let responseType = 'general'

      if (result.success) {
        const rawResult = result?.response?.result
        let parsed = rawResult
        if (typeof rawResult === 'string') {
          parsed = parseLLMJson(rawResult)
        }
        responseType = parsed?.response_type ?? 'general'
        messageText = parsed?.message ?? result?.response?.message ?? ''
        products = Array.isArray(parsed?.products) ? parsed.products : []
        comparison =
          parsed?.comparison &&
          Array.isArray(parsed?.comparison?.products) &&
          (parsed.comparison.products?.length ?? 0) > 0
            ? parsed.comparison
            : null
      } else {
        messageText = result?.error ?? 'Sorry, I encountered an error. Please try again.'
      }

      const agentMsg: Message = {
        id: generateId(),
        role: 'agent',
        content: messageText,
        products,
        comparison,
        responseType,
        timestamp: Date.now(),
      }

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c
          return { ...c, messages: [...c.messages, agentMsg] }
        })
      )
    } catch {
      const errMsg: Message = {
        id: generateId(),
        role: 'agent',
        content: 'An unexpected error occurred. Please try again.',
        timestamp: Date.now(),
      }
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== convId) return c
          return { ...c, messages: [...c.messages, errMsg] }
        })
      )
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [activeId, sampleMode])

  const sidebarConversations: Conversation[] = conversations.map((c) => ({
    id: c.id,
    title: c.title,
    createdAt: c.createdAt,
  }))

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[hsl(160,85%,35%)] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen bg-gradient-to-br from-[hsl(160,40%,94%)] via-[hsl(180,35%,93%)] to-[hsl(140,40%,94%)] flex font-sans tracking-[-0.01em]">
        {/* Sidebar */}
        <Sidebar
          conversations={sidebarConversations}
          activeConversationId={activeId}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Panel */}
        <div className="flex-1 flex flex-col min-w-0 h-screen">
          {/* Header */}
          <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-[hsl(160,28%,88%)]/60 bg-white/40 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-[hsl(160,30%,93%)] md:hidden text-[hsl(160,25%,40%)]"
              >
                <FiMenu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[hsl(160,85%,35%)] to-[hsl(140,70%,40%)] flex items-center justify-center">
                  <FiCpu className="w-4 h-4 text-white" />
                </div>
                <h1 className="text-base font-semibold text-[hsl(160,35%,8%)]">Smart Product Advisor</h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-[hsl(160,25%,40%)] cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleMode}
                  onCheckedChange={setSampleMode}
                  className="data-[state=checked]:bg-[hsl(160,85%,35%)]"
                />
              </div>
              <button
                onClick={() => setKbOpen(true)}
                className="p-2 rounded-lg hover:bg-[hsl(160,30%,93%)] text-[hsl(160,25%,40%)] transition-colors"
                title="Knowledge Base Settings"
              >
                <FiSettings className="w-5 h-5" />
              </button>
            </div>
          </header>

          {/* Chat */}
          <ChatArea
            messages={currentMessages}
            loading={loading}
            onSendMessage={handleSendMessage}
          />
        </div>

        {/* KB Dialog */}
        <KnowledgeBaseManager open={kbOpen} onOpenChange={setKbOpen} />

        {/* Agent Status */}
        <div className="fixed bottom-4 right-4 z-50">
          <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md px-3 py-2">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${activeAgentId ? 'bg-[hsl(45,95%,50%)] animate-pulse' : 'bg-[hsl(160,85%,35%)]'}`} />
              <span className="text-[10px] text-[hsl(160,25%,40%)]">
                Product Advisor {activeAgentId ? '-- Processing' : '-- Ready'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
