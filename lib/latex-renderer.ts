export function latexToText(content: string): string {
  let text = content
  
  // Remove all LaTeX document structure and packages
  text = text.replace(/\\documentclass\[.*?\]\{.*?\}/g, '')
  text = text.replace(/\\usepackage(?:\[.*?\])?\{.*?\}/g, '')
  text = text.replace(/\\pagestyle\{.*?\}/g, '')
  text = text.replace(/\\fancyhf\{.*?\}/g, '')
  text = text.replace(/\\fancyfoot\{.*?\}/g, '')
  text = text.replace(/\\renewcommand\{[^}]*\}\{[^}]*\}/g, '')
  text = text.replace(/\\addtolength\{[^}]*\}\{[^}]*\}/g, '')
  text = text.replace(/\\setlength\{[^}]*\}\{[^}]*\}/g, '')
  text = text.replace(/\\urlstyle\{.*?\}/g, '')
  text = text.replace(/\\raggedbottom/g, '')
  text = text.replace(/\\raggedright/g, '')
  
  // Remove titleformat and custom commands completely
  text = text.replace(/\\titleformat\{[^}]*\}(?:\{[^}]*\})*(?:\[[^\]]*\])?/g, '')
  text = text.replace(/\\newcommand\{[^}]+\}(?:\[[^\]]*\])?\{(?:[^{}]|\{[^}]*\})*\}/g, '')
  
  // Remove document environment markers
  text = text.replace(/\\begin\{document\}/g, '\n')
  text = text.replace(/\\end\{document\}/g, '')
  
  // Remove all LaTeX environments but keep content
  text = text.replace(/\\begin\{[^}]+\}(?:\{[^}]*\})*(?:\[[^\]]*\])?/g, '\n')
  text = text.replace(/\\end\{[^}]+\}/g, '\n')
  
  // Handle sections - extract just the title with markup for styling
  text = text.replace(/\\section\{([^}]+)\}/g, '\n\n**SECTION**$1**ENDSECTION**\n')
  
  // Remove all custom resume commands but extract content
  text = text.replace(/\\resumeSubheading\s*\{([^}]+)\}\{([^}]+)\}\s*\{([^}]+)\}\{([^}]+)\}/g, 
    '\n**COMPANY**$1**ENDCOMPANY** - $2\n**ROLE**$3**ENDROLE** ($4)\n')
  
  text = text.replace(/\\resumeSubItem\{([^}]+)\}\{([^}]+)\}/g, '\n• **SKILL**$1**ENDSKILL**: $2')
  text = text.replace(/\\resumeItem\{([^}]+)\}\{([^}]+)\}/g, '\n• **SKILL**$1**ENDSKILL**: $2')
  
  // Remove all remaining LaTeX commands but keep their content
  text = text.replace(/\\resumeSubHeadingListStart/g, '')
  text = text.replace(/\\resumeSubHeadingListEnd/g, '\n')
  text = text.replace(/\\resumeItemListStart/g, '')
  text = text.replace(/\\resumeItemListEnd/g, '\n')
  
  // Handle formatting commands - extract content only
  text = text.replace(/\\textbf\{([^}]+)\}/g, '**BOLD**$1**ENDBOLD**')
  text = text.replace(/\\textit\{([^}]+)\}/g, '**ITALIC**$1**ENDITALIC**')
  text = text.replace(/\\Large\s*\{?([^}]+)\}?/g, '**LARGE**$1**ENDLARGE**')
  text = text.replace(/\\large\s*\{?([^}]+)\}?/g, '$1')
  text = text.replace(/\\small\s*\{?([^}]+)\}?/g, '$1')
  text = text.replace(/\\scshape/g, '')
  
  // Handle tabular environments more specifically for header tables
  text = text.replace(/\\begin\{tabular\*?\}(?:\{[^}]*\})?(?:\[[^\]]*\])?([^\\]*?)\\end\{tabular\*?\}/gs, 
    (match, content) => {
      // Clean up table content - replace & with spacing and \\ with newlines
      let cleanContent = content
        .replace(/\s*&\s*/g, ' | ')  // Replace & with pipe separator
        .replace(/\\\\/g, '\n')     // Replace \\ with newlines
        .replace(/^\s*\|\s*/gm, '') // Remove leading pipes
        .replace(/\s*\|\s*$/gm, '') // Remove trailing pipes
        .trim()
      return '\n' + cleanContent + '\n'
    })
  
  // Handle basic items
  text = text.replace(/\\item\{([^}]+)\}/g, '\n• $1')
  text = text.replace(/\\item\s+([^\n\\]+)/g, '\n• $1')
  
  // Handle line breaks and spacing
  text = text.replace(/\\\\/g, '\n')
  text = text.replace(/\\&/g, ' ')
  text = text.replace(/\$\\circ\$/g, '•')
  
  // Handle special characters
  text = text.replace(/\\textendash/g, '–')
  text = text.replace(/\\%/g, '%')
  text = text.replace(/\\_/g, '_')
  text = text.replace(/\\\$/g, '$')
  text = text.replace(/\\\{/g, '{')
  text = text.replace(/\\\}/g, '}')
  text = text.replace(/\\#/g, '#')
  text = text.replace(/\\&/g, '&')
  
  // Remove any remaining LaTeX commands (backslash followed by word)
  text = text.replace(/\\[a-zA-Z]+\*?(?:\[[^\]]*\])?(?:\{[^}]*\})*/g, '')
  text = text.replace(/\\./g, '')
  
  // Clean up comments
  text = text.replace(/%.*$/gm, '')
  
  // Remove remaining braces and unwanted characters
  text = text.replace(/[{}]/g, '')
  
  // Remove control sequences and special symbols that are showing up
  text = text.replace(/\[[\d;]+~/g, '')  // Remove escape sequences like [27;2;13~
  text = text.replace(/\[\d+[~mK]/g, '')  // Remove other terminal escape sequences
  text = text.replace(/\x1b\[[0-9;]*m/g, '')  // Remove ANSI escape codes
  text = text.replace(/\s*#\d+\s*&\s*#\d+\s*/g, ' ')  // Remove #1 & #2 patterns
  text = text.replace(/\s*#\d+\s*/g, ' ')  // Remove remaining #1, #2 etc
  text = text.replace(/\s*&\s*#\d+\s*/g, ' ')  // Remove & #1 patterns
  text = text.replace(/\s*r\s*$/gm, '')  // Remove trailing 'r' characters
  text = text.replace(/^\s*r\s*$/gm, '')  // Remove lines with just 'r'
  text = text.replace(/\s*0em\[\s*\]\s*/g, ' ')  // Remove 0em[ ] patterns
  
  // Clean up remaining ampersands and table artifacts
  text = text.replace(/\s*&\s*&\s*/g, ' ')  // Remove double ampersands
  text = text.replace(/^\s*&\s*/gm, '')     // Remove leading ampersands
  text = text.replace(/\s*&\s*$/gm, '')     // Remove trailing ampersands
  text = text.replace(/\s*&\s*/g, ' ')      // Replace remaining single ampersands with space
  
  // Clean up whitespace
  text = text.replace(/\n\s*\n\s*\n+/g, '\n\n')
  text = text.replace(/^\s+|\s+$/g, '')
  text = text.replace(/[ \t]+/g, ' ')
  text = text.replace(/^\s*[\r\n]/gm, '\n')  // Remove empty lines with just whitespace
  
  // Final cleanup - remove any remaining markup tags that might have escaped
  text = text.replace(/\*\*[A-Z]+\*\*[^*]*?\*\*END[A-Z]+\*\*/g, (match) => {
    // Extract content between the tags
    const content = match.replace(/\*\*[A-Z]+\*\*(.*?)\*\*END[A-Z]+\*\*/g, '$1')
    return content
  })
  
  // Remove any orphaned markup tags
  text = text.replace(/\*\*[A-Z]+\*\*/g, '')
  text = text.replace(/\*\*END[A-Z]+\*\*/g, '')
  
  return text
}

export function processLatexContent(content: string): string {
  return latexToText(content)
}