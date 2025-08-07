'use client'

import { useState, useRef, useCallback } from 'react'
import { convertLatexToPDF, cleanupPDFUrl, getTestLatex } from '@/lib/pdf-service'

interface PDFPreviewProps {
  beforeContent: string
  afterContent: string
  isLoading?: boolean
}

interface PDFState {
  url: string | null
  isLoading: boolean
  error: string | null
}

export function PDFPreview({ beforeContent, afterContent, isLoading: parentLoading = false }: PDFPreviewProps) {
  const [beforePDF, setBeforePDF] = useState<PDFState>({ url: null, isLoading: false, error: null })
  const [afterPDF, setAfterPDF] = useState<PDFState>({ url: null, isLoading: false, error: null })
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
        
        setTimeout(() => {
          isScrollingRef.current = false
        }, 10)
      }
    }
  }, [])

  const convertToPDF = async (content: string, type: 'before' | 'after') => {
    if (!content.trim()) return

    const setState = type === 'before' ? setBeforePDF : setAfterPDF
    
    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const result = await convertLatexToPDF(content)
      
      if (result.success && result.pdfUrl) {
        setState(prev => {
          // Clean up previous URL if it exists
          if (prev.url) {
            cleanupPDFUrl(prev.url)
          }
          return { url: result.pdfUrl!, isLoading: false, error: null }
        })
      } else {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: result.error || 'PDF conversion failed' 
        }))
      }
    } catch (error) {
      console.error('PDF conversion error:', error)
      setState(prev => ({ 
        ...prev, 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to convert LaTeX to PDF' 
      }))
    }
  }

  if (parentLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-b-lg border-t-0 border">
        <div className="flex items-center space-x-2 text-slate-500">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-slate-600" />
          <span>Loading files...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-b-lg border-t-0 border shadow-sm overflow-hidden">
      <div className="grid grid-cols-2 gap-0">
        {/* Before PDF */}
        <div className="border-r border-slate-200">
          <div className="bg-slate-50 border-b px-4 py-2 text-sm font-semibold text-slate-700 flex items-center justify-between">
            <span>before.tex (PDF)</span>
            <div className="flex items-center space-x-2">
              {!beforePDF.url && !beforePDF.isLoading && !beforePDF.error && beforeContent && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => convertToPDF(getTestLatex(), 'before')}
                    className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded transition-colors"
                  >
                    Test Simple
                  </button>
                  <button
                    onClick={() => convertToPDF(beforeContent, 'before')}
                    className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded transition-colors"
                  >
                    Generate PDF
                  </button>
                </div>
              )}
              {beforePDF.isLoading && (
                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <div className="animate-spin rounded-full h-3 w-3 border border-slate-400 border-t-transparent" />
                  <span>Converting...</span>
                </div>
              )}
            </div>
          </div>
          <div 
            ref={beforeScrollRef}
            className="overflow-auto max-h-96"
            onScroll={handleScroll('before')}
          >
            {beforePDF.error ? (
              <div className="p-6 text-center">
                <div className="text-red-600 text-sm mb-4">
                  <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  PDF Conversion Failed
                </div>
                <p className="text-xs text-slate-500 mb-4">{beforePDF.error}</p>
                <button
                  onClick={() => convertToPDF(beforeContent, 'before')}
                  className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : beforePDF.url ? (
              <div className="h-96 relative">
                <embed
                  src={beforePDF.url}
                  type="application/pdf"
                  className="w-full h-full"
                  title="Before PDF Preview"
                />
                <div className="absolute top-2 right-2 flex space-x-2">
                  <button
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = beforePDF.url!
                      link.download = 'before.pdf'
                      document.body.appendChild(link)
                      link.click()
                      document.body.removeChild(link)
                    }}
                    className="px-2 py-1 bg-white/90 hover:bg-white text-slate-600 rounded text-xs border shadow-sm transition-colors"
                    title="Download PDF"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => window.open(beforePDF.url!, '_blank')}
                    className="px-2 py-1 bg-white/90 hover:bg-white text-slate-600 rounded text-xs border shadow-sm transition-colors"
                    title="Open in New Tab"
                  >
                    ↗
                  </button>
                </div>
              </div>
            ) : beforePDF.isLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center text-slate-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-slate-600 mx-auto mb-2" />
                  <p className="text-sm">Converting LaTeX to PDF...</p>
                  <p className="text-xs text-slate-400 mt-1">This may take 10-30 seconds</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-96 text-slate-500 text-sm">
                <div className="text-center">
                  <svg className="w-12 h-12 mx-auto mb-2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  Click "Generate PDF" to convert LaTeX
                </div>
              </div>
            )}
          </div>
        </div>

        {/* After PDF */}
        <div>
          <div className="bg-slate-50 border-b px-4 py-2 text-sm font-semibold text-slate-700 flex items-center justify-between">
            <span>after.tex (PDF)</span>
            <div className="flex items-center space-x-2">
              {!afterPDF.url && !afterPDF.isLoading && !afterPDF.error && afterContent && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => convertToPDF(getTestLatex(), 'after')}
                    className="text-xs bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded transition-colors"
                  >
                    Test Simple
                  </button>
                  <button
                    onClick={() => convertToPDF(afterContent, 'after')}
                    className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded transition-colors"
                  >
                    Generate PDF
                  </button>
                </div>
              )}
              {afterPDF.isLoading && (
                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <div className="animate-spin rounded-full h-3 w-3 border border-slate-400 border-t-transparent" />
                  <span>Converting...</span>
                </div>
              )}
            </div>
          </div>
          <div 
            ref={afterScrollRef}
            className="overflow-auto max-h-96"
            onScroll={handleScroll('after')}
          >
            {afterPDF.error ? (
              <div className="p-6 text-center">
                <div className="text-red-600 text-sm mb-4">
                  <svg className="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  PDF Conversion Failed
                </div>
                <p className="text-xs text-slate-500 mb-4">{afterPDF.error}</p>
                <button
                  onClick={() => convertToPDF(afterContent, 'after')}
                  className="text-xs bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : afterPDF.url ? (
              <div className="h-96 relative">
                <embed
                  src={afterPDF.url}
                  type="application/pdf"
                  className="w-full h-full"
                  title="After PDF Preview"
                />
                <div className="absolute top-2 right-2 flex space-x-2">
                  <button
                    onClick={() => {
                      const link = document.createElement('a')
                      link.href = afterPDF.url!
                      link.download = 'after.pdf'
                      document.body.appendChild(link)
                      link.click()
                      document.body.removeChild(link)
                    }}
                    className="px-2 py-1 bg-white/90 hover:bg-white text-slate-600 rounded text-xs border shadow-sm transition-colors"
                    title="Download PDF"
                  >
                    ↓
                  </button>
                  <button
                    onClick={() => window.open(afterPDF.url!, '_blank')}
                    className="px-2 py-1 bg-white/90 hover:bg-white text-slate-600 rounded text-xs border shadow-sm transition-colors"
                    title="Open in New Tab"
                  >
                    ↗
                  </button>
                </div>
              </div>
            ) : afterPDF.isLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="text-center text-slate-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-slate-600 mx-auto mb-2" />
                  <p className="text-sm">Converting LaTeX to PDF...</p>
                  <p className="text-xs text-slate-400 mt-1">This may take 10-30 seconds</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-96 text-slate-500 text-sm">
                <div className="text-center">
                  <svg className="w-12 h-12 mx-auto mb-2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  Click "Generate PDF" to convert LaTeX
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}