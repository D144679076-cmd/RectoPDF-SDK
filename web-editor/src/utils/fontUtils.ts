export function resolveFontStyle(pdfName: string): { family: string; weight: string; style: string } {
  const n = pdfName.toLowerCase()
  const bold   = n.includes('bold') || n.includes('-bd') || n.includes('demi') || n.includes('heavy')
  const italic = n.includes('italic') || n.includes('oblique') || n.includes('-it') || n.includes('-ob')

  let family = 'Arial, Helvetica, sans-serif'
  if (n.includes('courier') || n.includes('mono'))
    family = '"Courier New", Courier, monospace'
  else if (n.includes('times') || (n.includes('serif') && !n.includes('sans')))
    family = 'Georgia, "Times New Roman", Times, serif'

  return { family, weight: bold ? 'bold' : 'normal', style: italic ? 'italic' : 'normal' }
}
