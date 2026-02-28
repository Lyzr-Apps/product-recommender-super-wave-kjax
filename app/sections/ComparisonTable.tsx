'use client'

import { FiThumbsUp, FiThumbsDown } from 'react-icons/fi'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'

export interface Comparison {
  products?: string[]
  features?: Array<{ feature?: string; values?: string[] }>
  pros?: string[][]
  cons?: string[][]
}

interface ComparisonTableProps {
  comparison: Comparison
}

export default function ComparisonTable({ comparison }: ComparisonTableProps) {
  const products = Array.isArray(comparison?.products) ? comparison.products : []
  const features = Array.isArray(comparison?.features) ? comparison.features : []
  const pros = Array.isArray(comparison?.pros) ? comparison.pros : []
  const cons = Array.isArray(comparison?.cons) ? comparison.cons : []

  if (products.length === 0) return null

  return (
    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md overflow-hidden">
      <ScrollArea className="w-full">
        <div className="min-w-[400px]">
          {/* Header */}
          <div className="grid border-b border-[hsl(160,28%,88%)]" style={{ gridTemplateColumns: `160px repeat(${products.length}, 1fr)` }}>
            <div className="p-3 font-semibold text-xs uppercase tracking-wider text-[hsl(160,25%,40%)] bg-[hsl(160,30%,93%)]/50">
              Feature
            </div>
            {products.map((name, i) => (
              <div key={i} className="p-3 font-semibold text-sm text-[hsl(160,35%,8%)] bg-[hsl(160,30%,93%)]/50 text-center border-l border-[hsl(160,28%,88%)]">
                {name ?? `Product ${i + 1}`}
              </div>
            ))}
          </div>

          {/* Feature Rows */}
          {features.map((row, i) => {
            const vals = Array.isArray(row?.values) ? row.values : []
            return (
              <div key={i} className="grid border-b border-[hsl(160,28%,88%)]/60" style={{ gridTemplateColumns: `160px repeat(${products.length}, 1fr)` }}>
                <div className="p-3 text-xs font-medium text-[hsl(160,35%,8%)] bg-[hsl(160,40%,94%)]/30">
                  {row?.feature ?? ''}
                </div>
                {products.map((_, j) => (
                  <div key={j} className="p-3 text-xs text-[hsl(160,25%,40%)] text-center border-l border-[hsl(160,28%,88%)]/60">
                    {vals[j] ?? '-'}
                  </div>
                ))}
              </div>
            )
          })}

          {/* Pros */}
          {pros.length > 0 && (
            <div className="grid border-b border-[hsl(160,28%,88%)]/60" style={{ gridTemplateColumns: `160px repeat(${products.length}, 1fr)` }}>
              <div className="p-3 text-xs font-semibold text-[hsl(160,85%,35%)] bg-[hsl(160,40%,94%)]/40 flex items-center gap-1.5">
                <FiThumbsUp className="w-3.5 h-3.5" /> Pros
              </div>
              {products.map((_, j) => {
                const productPros = Array.isArray(pros[j]) ? pros[j] : []
                return (
                  <div key={j} className="p-3 border-l border-[hsl(160,28%,88%)]/60">
                    <ul className="space-y-1">
                      {productPros.map((pro, k) => (
                        <li key={k} className="text-xs text-[hsl(160,85%,30%)] flex items-start gap-1">
                          <span className="text-[hsl(160,85%,35%)] mt-0.5">+</span>
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          )}

          {/* Cons */}
          {cons.length > 0 && (
            <div className="grid" style={{ gridTemplateColumns: `160px repeat(${products.length}, 1fr)` }}>
              <div className="p-3 text-xs font-semibold text-[hsl(0,84%,60%)] bg-red-50/40 flex items-center gap-1.5">
                <FiThumbsDown className="w-3.5 h-3.5" /> Cons
              </div>
              {products.map((_, j) => {
                const productCons = Array.isArray(cons[j]) ? cons[j] : []
                return (
                  <div key={j} className="p-3 border-l border-[hsl(160,28%,88%)]/60">
                    <ul className="space-y-1">
                      {productCons.map((con, k) => (
                        <li key={k} className="text-xs text-[hsl(0,60%,45%)] flex items-start gap-1">
                          <span className="text-[hsl(0,84%,60%)] mt-0.5">-</span>
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  )
}
