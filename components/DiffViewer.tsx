'use client'

import { DiffResult } from '@/lib/diff-utils'
import { clsx } from 'clsx'

interface DiffViewerProps {
  diffResults: DiffResult[]
  isLoading?: boolean
}

export function DiffViewer({ diffResults, isLoading = false }: DiffViewerProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-lg border">
        <div className="flex items-center space-x-2 text-slate-500">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-slate-600" />
          <span>Loading diff...</span>
        </div>
      </div>
    )
  }

  if (diffResults.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500 bg-white rounded-lg border">
        No differences found or files not loaded yet.
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
      <div className="bg-slate-50 border-b px-4 py-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">LaTeX File Comparison</h3>
        <div className="flex items-center space-x-4 text-xs text-slate-500">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-addition-500 rounded-sm" />
            <span>Added</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-deletion-500 rounded-sm" />
            <span>Removed</span>
          </div>
        </div>
      </div>
      
      <div className="font-mono text-sm overflow-x-auto">
        {diffResults.map((result, index) => (
          <div
            key={index}
            className={clsx(
              'diff-line flex',
              {
                'diff-line-addition': result.type === 'addition',
                'diff-line-deletion': result.type === 'deletion',
                'diff-line-unchanged': result.type === 'unchanged',
              }
            )}
          >
            <div className="diff-line-number flex-shrink-0">
              <span className="text-slate-400">
                {result.lineNumber.before || ' '}
              </span>
              <span className="text-slate-300 mx-1">|</span>
              <span className="text-slate-400">
                {result.lineNumber.after || ' '}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <span className={clsx(
                'inline-block mr-2 w-4 text-center',
                {
                  'text-addition-600': result.type === 'addition',
                  'text-deletion-600': result.type === 'deletion',
                  'text-slate-300': result.type === 'unchanged',
                }
              )}>
                {result.type === 'addition' ? '+' : result.type === 'deletion' ? '-' : ' '}
              </span>
              <span className="whitespace-pre-wrap break-words">
                {result.content}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}