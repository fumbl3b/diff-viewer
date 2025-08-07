'use client'

import { useState, useEffect } from 'react'
import { DiffViewer } from '@/components/DiffViewer'
import { SideBySideViewer } from '@/components/SideBySideViewer'
import { CompiledPreview } from '@/components/CompiledPreview'
import { PDFPreview } from '@/components/PDFPreview'
import { TabNavigation } from '@/components/TabNavigation'
import { generateDiff, DiffResult, readFileContent } from '@/lib/diff-utils'

export default function Home() {
  const [diffResults, setDiffResults] = useState<DiffResult[]>([])
  const [beforeContent, setBeforeContent] = useState('')
  const [afterContent, setAfterContent] = useState('')
  const [activeTab, setActiveTab] = useState('unified')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadAndComparFiles() {
      try {
        setIsLoading(true)
        setError(null)

        const [beforeData, afterData] = await Promise.all([
          readFileContent('before.tex'),
          readFileContent('after.tex')
        ])

        if (!beforeData || !afterData) {
          setError('Failed to load one or both LaTeX files')
          return
        }

        setBeforeContent(beforeData)
        setAfterContent(afterData)
        const diff = generateDiff(beforeData, afterData)
        setDiffResults(diff)
      } catch (err) {
        console.error('Error processing files:', err)
        setError('An error occurred while processing the files')
      } finally {
        setIsLoading(false)
      }
    }

    loadAndComparFiles()
  }, [])

  const refreshDiff = () => {
    setDiffResults([])
    setBeforeContent('')
    setAfterContent('')
    setError(null)
    setIsLoading(true)
    
    setTimeout(async () => {
      try {
        const [beforeData, afterData] = await Promise.all([
          readFileContent('before.tex'),
          readFileContent('after.tex')
        ])

        if (!beforeData || !afterData) {
          setError('Failed to load one or both LaTeX files')
          return
        }

        setBeforeContent(beforeData)
        setAfterContent(afterData)
        const diff = generateDiff(beforeData, afterData)
        setDiffResults(diff)
      } catch (err) {
        console.error('Error processing files:', err)
        setError('An error occurred while processing the files')
      } finally {
        setIsLoading(false)
      }
    }, 500)
  }

  const additionCount = diffResults.filter(r => r.type === 'addition').length
  const deletionCount = diffResults.filter(r => r.type === 'deletion').length

  const tabs = [
    {
      id: 'unified',
      label: 'Unified Diff',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      id: 'sideBySide',
      label: 'Side by Side',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      )
    },
    {
      id: 'textOnly',
      label: 'Text-Only',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      )
    },
    {
      id: 'pdfPreview',
      label: 'PDF Preview',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      )
    }
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'unified':
        return <DiffViewer diffResults={diffResults} isLoading={isLoading} />
      case 'sideBySide':
        return (
          <SideBySideViewer 
            beforeContent={beforeContent} 
            afterContent={afterContent}
            diffResults={diffResults}
            isLoading={isLoading} 
          />
        )
      case 'textOnly':
        return (
          <CompiledPreview 
            beforeContent={beforeContent} 
            afterContent={afterContent}
            isLoading={isLoading} 
          />
        )
      case 'pdfPreview':
        return (
          <PDFPreview 
            beforeContent={beforeContent} 
            afterContent={afterContent}
            isLoading={false} // Don't let PDF loading block this tab
          />
        )
      default:
        return <DiffViewer diffResults={diffResults} isLoading={isLoading} />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">
            LaTeX Diff Viewer
          </h1>
          <p className="text-slate-600 text-lg mb-6">
            Comparing <code className="bg-slate-200 px-2 py-1 rounded text-sm">before.tex</code> and{' '}
            <code className="bg-slate-200 px-2 py-1 rounded text-sm">after.tex</code>
          </p>
          
          {!isLoading && !error && (
            <div className="flex justify-center items-center space-x-6 mb-6">
              <div className="flex items-center space-x-2 text-addition-700">
                <div className="w-4 h-4 bg-addition-500 rounded-sm" />
                <span className="font-semibold">{additionCount} additions</span>
              </div>
              <div className="flex items-center space-x-2 text-deletion-700">
                <div className="w-4 h-4 bg-deletion-500 rounded-sm" />
                <span className="font-semibold">{deletionCount} deletions</span>
              </div>
            </div>
          )}

          <button
            onClick={refreshDiff}
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                Loading...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh Diff
              </>
            )}
          </button>
        </header>

        {error && (
          <div className="mb-8 p-4 bg-deletion-50 border border-deletion-200 rounded-lg text-deletion-700">
            <strong>Error:</strong> {error}
          </div>
        )}

        <main>
          <TabNavigation 
            tabs={tabs} 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
          />
          {renderContent()}
        </main>

        <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>Built with Next.js, React, and Tailwind CSS</p>
        </footer>
      </div>
    </div>
  )
}