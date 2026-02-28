'use client'

import { FiCheck, FiInfo } from 'react-icons/fi'

export interface Product {
  name?: string
  price?: string
  category?: string
  description?: string
  keyFeatures?: string[]
  fitReasoning?: string
  fitScore?: number
}

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const name = product?.name ?? 'Unknown Product'
  const price = product?.price ?? ''
  const category = product?.category ?? ''
  const description = product?.description ?? ''
  const features = Array.isArray(product?.keyFeatures) ? product.keyFeatures : []
  const fitReasoning = product?.fitReasoning ?? ''
  const fitScore = product?.fitScore ?? 0

  const scoreColor = fitScore >= 8
    ? 'text-[hsl(160,85%,35%)]'
    : fitScore >= 5
      ? 'text-[hsl(45,95%,40%)]'
      : 'text-[hsl(0,84%,60%)]'

  return (
    <div className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] p-4 shadow-md hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-base text-[hsl(160,35%,8%)] truncate">{name}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {price && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[hsl(45,95%,50%)] text-[hsl(45,60%,15%)]">
                {price}
              </span>
            )}
            {category && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[hsl(160,30%,93%)] text-[hsl(160,25%,40%)]">
                {category}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-center ml-3 flex-shrink-0">
          <div className={`text-lg font-bold ${scoreColor}`}>{fitScore}</div>
          <div className="text-[10px] text-[hsl(160,25%,40%)]">/10</div>
        </div>
      </div>

      {description && (
        <p className="text-sm text-[hsl(160,25%,40%)] mb-3 line-clamp-2">{description}</p>
      )}

      {features.length > 0 && (
        <div className="mb-3">
          <ul className="space-y-1">
            {features.slice(0, 5).map((feat, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-xs text-[hsl(160,35%,8%)]">
                <FiCheck className="w-3.5 h-3.5 text-[hsl(160,85%,35%)] mt-0.5 flex-shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fitReasoning && (
        <div className="bg-[hsl(160,40%,94%)]/60 rounded-lg p-2.5 border border-[hsl(160,28%,88%)]/50">
          <div className="flex items-center gap-1.5 mb-1">
            <FiInfo className="w-3 h-3 text-[hsl(160,85%,35%)]" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[hsl(160,85%,35%)]">Why this fits</span>
          </div>
          <p className="text-xs text-[hsl(160,25%,40%)] leading-relaxed">{fitReasoning}</p>
        </div>
      )}
    </div>
  )
}
