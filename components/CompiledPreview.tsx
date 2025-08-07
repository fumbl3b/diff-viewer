'use client'

import { useRef, useCallback } from 'react'
import { processLatexContent } from '@/lib/latex-renderer'

interface CompiledPreviewProps {
  beforeContent: string
  afterContent: string
  isLoading?: boolean
}

export function CompiledPreview({ beforeContent, afterContent, isLoading = false }: CompiledPreviewProps) {
  const beforeScrollRef = useRef<HTMLDivElement>(null)
  const afterScrollRef = useRef<HTMLDivElement>(null)
  const isScrollingRef = useRef(false)

  const handleScroll = useCallback((source: 'before' | 'after') => {
    return (e: React.UIEvent<HTMLDivElement>) => {
      if (isScrollingRef.current) return
      
      const sourceElement = e.target as HTMLDivElement
      const targetElement = source === 'before' ? afterScrollRef.current : beforeScrollRef.current
      
      if (targetElement) {
        isScrollingRef.current = true
        targetElement.scrollTop = sourceElement.scrollTop
        targetElement.scrollLeft = sourceElement.scrollLeft
        
        // Reset the flag after a short delay to allow for smooth scrolling
        setTimeout(() => {
          isScrollingRef.current = false
        }, 10)
      }
    }
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-b-lg border-t-0 border">
        <div className="flex items-center space-x-2 text-slate-500">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-slate-600" />
          <span>Loading preview...</span>
        </div>
      </div>
    )
  }

  if (!beforeContent && !afterContent) {
    return (
      <div className="text-center py-12 text-slate-500 bg-white rounded-b-lg border-t-0 border">
        No files loaded yet.
      </div>
    )
  }

  const beforeText = processLatexContent(beforeContent)
  const afterText = processLatexContent(afterContent)

  const formatText = (text: string) => {
    // Convert markup to JSX elements
    const parts = text.split(/(\*\*[A-Z]+\*\*.*?\*\*END[A-Z]+\*\*)/g)
    
    return parts.map((part, index) => {
      // Handle section titles
      if (part.includes('**SECTION**')) {
        const content = part.replace(/\*\*SECTION\*\*(.*?)\*\*ENDSECTION\*\*/g, '$1')
        return <div key={index} className="text-lg font-bold text-slate-800 border-b border-slate-300 pb-1 mb-3 mt-4 first:mt-0">{content}</div>
      }
      
      // Handle company names
      if (part.includes('**COMPANY**')) {
        const content = part.replace(/\*\*COMPANY\*\*(.*?)\*\*ENDCOMPANY\*\*/g, '$1')
        return <span key={index} className="font-bold text-slate-800">{content}</span>
      }
      
      // Handle roles
      if (part.includes('**ROLE**')) {
        const content = part.replace(/\*\*ROLE\*\*(.*?)\*\*ENDROLE\*\*/g, '$1')
        return <span key={index} className="italic text-slate-600">{content}</span>
      }
      
      // Handle skills
      if (part.includes('**SKILL**')) {
        const content = part.replace(/\*\*SKILL\*\*(.*?)\*\*ENDSKILL\*\*/g, '$1')
        return <span key={index} className="font-semibold text-slate-700">{content}</span>
      }
      
      // Handle bold text
      if (part.includes('**BOLD**')) {
        const content = part.replace(/\*\*BOLD\*\*(.*?)\*\*ENDBOLD\*\*/g, '$1')
        return <span key={index} className="font-bold">{content}</span>
      }
      
      // Handle italic text
      if (part.includes('**ITALIC**')) {
        const content = part.replace(/\*\*ITALIC\*\*(.*?)\*\*ENDITALIC\*\*/g, '$1')
        return <span key={index} className="italic">{content}</span>
      }
      
      // Handle large text (like names in header)
      if (part.includes('**LARGE**')) {
        const content = part.replace(/\*\*LARGE\*\*(.*?)\*\*ENDLARGE\*\*/g, '$1')
        return <div key={index} className="text-xl font-bold text-slate-900 mb-2">{content}</div>
      }
      
      // Clean up any remaining markup that might have escaped
      let cleanPart = part
        .replace(/\*\*[A-Z]+\*\*/g, '')  // Remove any unmatched start tags
        .replace(/\*\*END[A-Z]+\*\*/g, '')  // Remove any unmatched end tags
      
      // Return plain text with preserved whitespace
      return <span key={index} className="whitespace-pre-wrap">{cleanPart}</span>
    })
  }

  return (
    <div className="bg-white rounded-b-lg border-t-0 border shadow-sm overflow-hidden">
      <div className="grid grid-cols-2 gap-0">
        {/* Before preview */}
        <div className="border-r border-slate-200">
          <div className="bg-slate-50 border-b px-4 py-2 text-sm font-semibold text-slate-700">
            before.tex (Text-Only)
          </div>
          <div 
            ref={beforeScrollRef}
            className="p-6 overflow-y-auto max-h-96 text-content"
            onScroll={handleScroll('before')}
          >
            <div className="text-sm leading-relaxed text-slate-700 font-sans space-y-2">
              {formatText(beforeText)}
            </div>
          </div>
        </div>

        {/* After preview */}
        <div>
          <div className="bg-slate-50 border-b px-4 py-2 text-sm font-semibold text-slate-700">
            after.tex (Text-Only)
          </div>
          <div 
            ref={afterScrollRef}
            className="p-6 overflow-y-auto max-h-96 text-content"
            onScroll={handleScroll('after')}
          >
            <div className="text-sm leading-relaxed text-slate-700 font-sans space-y-2">
              {formatText(afterText)}
            </div>
          </div>
        </div>
      </div>
      
    </div>
  )
}