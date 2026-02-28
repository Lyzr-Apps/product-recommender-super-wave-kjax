'use client'

import { FiSearch, FiGrid, FiLayers, FiUsers, FiZap } from 'react-icons/fi'

interface WelcomeStateProps {
  onPromptClick: (prompt: string) => void
}

const STARTER_PROMPTS = [
  { text: 'Project management under $20/mo', icon: FiGrid },
  { text: 'Best design tools for freelancers', icon: FiLayers },
  { text: 'Compare CRM options', icon: FiSearch },
  { text: 'Team collaboration software', icon: FiUsers },
  { text: 'Marketing automation tools', icon: FiZap },
]

export default function WelcomeState({ onPromptClick }: WelcomeStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-12">
      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[hsl(160,85%,35%)] to-[hsl(140,70%,40%)] flex items-center justify-center mb-6 shadow-lg shadow-[hsl(160,85%,35%)]/20">
        <FiSearch className="w-7 h-7 text-white" />
      </div>

      <h1 className="text-2xl md:text-3xl font-semibold tracking-[-0.01em] leading-[1.55] text-[hsl(160,35%,8%)] text-center mb-2">
        What can I help you find?
      </h1>
      <p className="text-[hsl(160,25%,40%)] text-sm md:text-base text-center mb-10 max-w-md">
        Discover the perfect digital products for your needs. Ask me anything about tools, pricing, or comparisons.
      </p>

      <div className="flex flex-wrap justify-center gap-3 max-w-2xl">
        {STARTER_PROMPTS.map((prompt) => {
          const Icon = prompt.icon
          return (
            <button
              key={prompt.text}
              onClick={() => onPromptClick(prompt.text)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-[hsl(160,28%,88%)] bg-white/60 backdrop-blur-sm text-sm text-[hsl(160,35%,8%)] hover:bg-[hsl(160,85%,35%)] hover:text-white hover:border-[hsl(160,85%,35%)] transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{prompt.text}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
