const BEETUNE_API_BASE = 'https://resume-bknd.onrender.com'

export interface PDFConversionResult {
  success: boolean
  pdfUrl?: string
  error?: string
}

export async function convertLatexToPDF(latexContent: string): Promise<PDFConversionResult> {
  try {
    console.log('Converting LaTeX to PDF...')
    console.log('LaTeX content length:', latexContent.length)
    console.log('First 200 chars:', latexContent.substring(0, 200))
    
    const response = await fetch(`${BEETUNE_API_BASE}/convert/latex`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/pdf, application/json',
      },
      body: JSON.stringify({
        latex_content: latexContent
      })
    })

    console.log('Response status:', response.status)
    console.log('Response headers:', Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const errorText = await response.text()
      return {
        success: false,
        error: `Conversion failed: ${response.status} - ${errorText}`
      }
    }

    const contentType = response.headers.get('content-type')
    
    if (contentType?.includes('application/pdf')) {
      // If the response is a PDF blob, create a URL for it
      const pdfBlob = await response.blob()
      const pdfUrl = URL.createObjectURL(pdfBlob)
      
      return {
        success: true,
        pdfUrl
      }
    } else {
      // If the response is JSON with PDF content
      const result = await response.json()
      console.log('JSON response:', result)
      
      if (result.pdf_content) {
        // Use data URL instead of blob URL to avoid Chrome blocking
        const pdfUrl = `data:application/pdf;base64,${result.pdf_content}`
        
        return {
          success: true,
          pdfUrl
        }
      } else if (result.success && result.pdfUrl) {
        return {
          success: true,
          pdfUrl: result.pdfUrl
        }
      } else {
        return {
          success: false,
          error: result.error || 'Unknown conversion error'
        }
      }
    }
  } catch (error) {
    console.error('PDF conversion error:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Network or conversion error'
    }
  }
}

export function cleanupPDFUrl(url: string) {
  // Data URLs don't need cleanup like blob URLs
  // This function is kept for backwards compatibility
}

export function getTestLatex(): string {
  return `\\documentclass{article}
\\begin{document}
\\title{Test Document}
\\author{Test Author}
\\date{\\today}
\\maketitle

\\section{Introduction}
This is a very simple test document to check if PDF generation works.

\\section{Content}
Some basic content here.
\\begin{itemize}
\\item First item
\\item Second item
\\end{itemize}

\\end{document}`
}