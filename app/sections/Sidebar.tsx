'use client'

import { FiPlus, FiMessageSquare, FiTrash2, FiX } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'

export interface Conversation {
  id: string
  title: string
  createdAt: number
}

interface SidebarProps {
  conversations: Conversation[]
  activeConversationId: string | null
  onNewChat: () => void
  onSelectConversation: (id: string) => void
  onDeleteConversation: (id: string) => void
  isOpen: boolean
  onClose: () => void
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(ts).toLocaleDateString()
}

export default function Sidebar({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed md:relative z-40 md:z-auto top-0 left-0 h-full w-[280px] backdrop-blur-[16px] bg-white/75 border-r border-white/[0.18] flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-[hsl(160,28%,88%)]/60">
          <Button
            onClick={onNewChat}
            className="flex-1 bg-[hsl(160,85%,35%)] hover:bg-[hsl(160,85%,30%)] text-white rounded-[0.875rem] text-sm font-medium h-10"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
          <button
            onClick={onClose}
            className="ml-2 p-2 rounded-lg hover:bg-[hsl(160,30%,93%)] md:hidden text-[hsl(160,25%,40%)]"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* Conversations */}
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {conversations.length === 0 ? (
              <p className="text-xs text-[hsl(160,25%,40%)] text-center py-8 px-4">
                No conversations yet. Start a new chat to get product recommendations.
              </p>
            ) : (
              conversations.map((conv) => {
                const isActive = conv.id === activeConversationId
                return (
                  <div
                    key={conv.id}
                    onClick={() => onSelectConversation(conv.id)}
                    className={`group flex items-center gap-2 px-3 py-2.5 rounded-[0.625rem] cursor-pointer transition-colors ${isActive ? 'bg-[hsl(160,85%,35%)]/10 border border-[hsl(160,85%,35%)]/20' : 'hover:bg-[hsl(160,30%,93%)]/60'}`}
                  >
                    <FiMessageSquare className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[hsl(160,85%,35%)]' : 'text-[hsl(160,25%,40%)]'}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${isActive ? 'font-medium text-[hsl(160,35%,8%)]' : 'text-[hsl(160,35%,8%)]'}`}>
                        {conv.title}
                      </p>
                      <p className="text-[10px] text-[hsl(160,25%,40%)]">
                        {timeAgo(conv.createdAt)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteConversation(conv.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-[hsl(0,84%,60%)] transition-opacity"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-3 border-t border-[hsl(160,28%,88%)]/60">
          <p className="text-[10px] text-[hsl(160,25%,40%)] text-center">
            Smart Product Advisor
          </p>
        </div>
      </aside>
    </>
  )
}
