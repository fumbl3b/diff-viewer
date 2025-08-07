import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  const filename = params.filename
  
  if (!filename.endsWith('.tex')) {
    return NextResponse.json(
      { error: 'Only .tex files are allowed' },
      { status: 400 }
    )
  }
  
  const allowedFiles = ['before.tex', 'after.tex']
  if (!allowedFiles.includes(filename)) {
    return NextResponse.json(
      { error: 'File not found' },
      { status: 404 }
    )
  }
  
  try {
    const filePath = path.join(process.cwd(), filename)
    const content = await fs.readFile(filePath, 'utf-8')
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8'
      }
    })
  } catch (error) {
    console.error('Error reading file:', error)
    return NextResponse.json(
      { error: 'File could not be read' },
      { status: 500 }
    )
  }
}