'use client'

import { useState, useRef, useEffect } from 'react'
import { FiSend, FiCpu } from 'react-icons/fi'
import { ScrollArea } from '@/components/ui/scroll-area'
import ProductCard from './ProductCard'
import ComparisonTable from './ComparisonTable'
import WelcomeState from './WelcomeState'
import type { Product } from './ProductCard'
import type { Comparison } from './ComparisonTable'

export interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  products?: Product[]
  comparison?: Comparison | null
  responseType?: string
  timestamp: number
}

interface ChatAreaProps {
  messages: Message[]
  loading: boolean
  onSendMessage: (text: string) => void
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

export default function ChatArea({ messages, loading, onSendMessage }: ChatAreaProps) {
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || loading) return
    onSendMessage(trimmed)
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    if (val.length <= 500) {
      setInput(val)
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px'
    }
  }

  const hasMessages = messages.length > 0

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 md:px-8">
        {!hasMessages ? (
          <WelcomeState onPromptClick={onSendMessage} />
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'agent' && (
                  <div className="w-8 h-8 rounded-full bg-[hsl(160,85%,35%)] flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                    <FiCpu className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? '' : ''}`}>
                  {/* Message Bubble */}
                  <div
                    className={`px-4 py-3 rounded-[0.875rem] ${msg.role === 'user' ? 'bg-[hsl(160,85%,35%)] text-white rounded-br-sm' : 'backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm text-[hsl(160,35%,8%)] rounded-bl-sm'}`}
                  >
                    {msg.role === 'user' ? (
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    ) : (
                      <div className="text-[hsl(160,35%,8%)]">
                        {renderMarkdown(msg.content)}
                      </div>
                    )}
                  </div>

                  {/* Product Cards */}
                  {msg.role === 'agent' && Array.isArray(msg.products) && msg.products.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-3">
                      {msg.products.map((product, idx) => (
                        <ProductCard key={idx} product={product} />
                      ))}
                    </div>
                  )}

                  {/* Comparison Table */}
                  {msg.role === 'agent' && msg.comparison && Array.isArray(msg.comparison?.products) && (msg.comparison.products?.length ?? 0) > 0 && (
                    <div className="mt-3">
                      <ComparisonTable comparison={msg.comparison} />
                    </div>
                  )}

                  {/* Timestamp */}
                  <p className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-right text-[hsl(160,25%,40%)]' : 'text-[hsl(160,25%,40%)]'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="w-8 h-8 rounded-full bg-[hsl(160,85%,35%)] flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                  <FiCpu className="w-4 h-4 text-white" />
                </div>
                <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] shadow-sm px-4 py-3 rounded-[0.875rem] rounded-bl-sm">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[hsl(160,85%,35%)] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[hsl(160,85%,35%)] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[hsl(160,85%,35%)] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="border-t border-[hsl(160,28%,88%)]/60 bg-white/50 backdrop-blur-sm px-4 py-3 md:px-8">
        <div className="max-w-3xl mx-auto flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask about products, compare tools, or get recommendations..."
              rows={1}
              className="w-full resize-none rounded-[0.875rem] border border-[hsl(160,28%,88%)] bg-white/80 px-4 py-3 text-sm text-[hsl(160,35%,8%)] placeholder:text-[hsl(160,25%,40%)]/50 focus:outline-none focus:ring-2 focus:ring-[hsl(160,85%,35%)]/30 focus:border-[hsl(160,85%,35%)] transition-colors"
            />
            <span className="absolute right-3 bottom-2 text-[10px] text-[hsl(160,25%,40%)]/50">
              {input.length}/500
            </span>
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full bg-[hsl(160,85%,35%)] hover:bg-[hsl(160,85%,30%)] text-white flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <FiSend className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
