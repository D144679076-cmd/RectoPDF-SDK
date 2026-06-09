import { ref, type Ref } from 'vue'
import { useQuasar } from 'quasar'
import { usePdfStore } from 'src/stores/usePdfStore'
import { screenToPdf, rectToQuadPoints, normaliseRect } from 'src/utils/coords'

interface DragState {
  active: boolean
  startX: number
  startY: number
  currentX: number
  currentY: number
}

// Accumulated freehand points for the current draw stroke (screen space).
let drawPoints: number[] = []

/**
 * Wires SVG overlay mouse events to WASM annotation calls.
 * Returns drag state for the overlay to draw a live preview rectangle.
 *
 * @param overlayRef - ref to the SVG element used for coordinate mapping
 * @param canvasH    - reactive canvas height in CSS pixels for coordinate conversion
 */
export function useAnnotations(
  overlayRef: Ref<SVGSVGElement | null>,
  canvasH: Ref<number>,
) {
  const $q = useQuasar()
  const store = usePdfStore()

  const drag = ref<DragState>({ active: false, startX: 0, startY: 0, currentX: 0, currentY: 0 })

  function isRectTool() {
    return ['highlight', 'underline', 'strikeout', 'squiggly', 'link', 'text', 'redact',
      'rect', 'ellipse'].includes(store.tool)
  }

  function isLineTool() {
    return store.tool === 'line-shape'
  }

  function svgCoords(e: MouseEvent): { x: number; y: number } {
    const svg = overlayRef.value
    if (!svg) return { x: e.offsetX, y: e.offsetY }
    const rect = svg.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  function onMouseDown(e: MouseEvent) {
    if (store.tool === 'select' || store.tool === 'pan') return
    if (store.tool === 'note' || store.tool === 'image') return
    if (store.tool === 'edit-text') return
    const { x, y } = svgCoords(e)
    if (store.tool === 'draw' || store.tool === 'freehand-highlight') {
      drawPoints = [x, y]
      drag.value = { active: true, startX: x, startY: y, currentX: x, currentY: y }
      e.preventDefault()
      return
    }
    drag.value = { active: true, startX: x, startY: y, currentX: x, currentY: y }
    e.preventDefault()
  }

  function onMouseMove(e: MouseEvent) {
    if (!drag.value.active) return
    const { x, y } = svgCoords(e)
    drag.value.currentX = x
    drag.value.currentY = y
    if (store.tool === 'draw' || store.tool === 'freehand-highlight') {
      drawPoints.push(x, y)
    }
  }

  async function onMouseUp(e: MouseEvent) {
    if (!drag.value.active) return
    drag.value.active = false

    const h = canvasH.value
    if (h === 0) return

    const { x, y } = svgCoords(e)
    const { startX, startY } = drag.value
    const norm = normaliseRect(startX, startY, x, y)

    // Freehand tools: commit ink points
    if (store.tool === 'draw' || store.tool === 'freehand-highlight') {
      const pdfPoints: number[] = []
      for (let i = 0; i + 1 < drawPoints.length; i += 2) {
        const p = screenToPdf(drawPoints[i]!, drawPoints[i + 1]!, h, store.scale)
        pdfPoints.push(p.x, p.y)
      }
      drawPoints = []
      if (pdfPoints.length >= 4) {
        try {
          if (store.tool === 'freehand-highlight') {
            await store.addFreehandHighlight(new Float64Array(pdfPoints))
          } else {
            await store.addInk(new Float64Array(pdfPoints))
          }
        } catch (err) {
          $q.notify({ type: 'negative', message: String(err) })
        }
      }
      return
    }

    // Line tool: needs at least a minimum drag
    if (store.tool === 'line-shape') {
      const pdfStart = screenToPdf(startX, startY, h, store.scale)
      const pdfEnd   = screenToPdf(x, y, h, store.scale)
      if (Math.abs(pdfEnd.x - pdfStart.x) < 2 && Math.abs(pdfEnd.y - pdfStart.y) < 2) return
      try {
        await store.addLine(pdfStart.x, pdfStart.y, pdfEnd.x, pdfEnd.y)
      } catch (err) {
        $q.notify({ type: 'negative', message: String(err) })
      }
      return
    }

    if (Math.abs(norm.x2 - norm.x1) < 4 || Math.abs(norm.y2 - norm.y1) < 4) return

    const pdfTL = screenToPdf(norm.x1, norm.y1, h, store.scale)
    const pdfBR = screenToPdf(norm.x2, norm.y2, h, store.scale)
    const qp = rectToQuadPoints(pdfTL.x, pdfBR.y, pdfBR.x, pdfTL.y)

    // PDF rect in WASM coords: x, y = bottom-left; w, h positive
    const pdfX = pdfTL.x
    const pdfY = pdfBR.y
    const pdfW = pdfBR.x - pdfTL.x
    const pdfH = pdfTL.y - pdfBR.y

    try {
      switch (store.tool) {
        case 'highlight':
          await store.addHighlight(qp)
          break
        case 'underline':
          await store.addUnderline(qp)
          break
        case 'strikeout':
          await store.addStrikeout(qp)
          break
        case 'squiggly':
          await store.addSquiggly(qp)
          break
        case 'redact':
          await store.addRedact(pdfX, pdfY, pdfW, pdfH)
          break
        case 'rect':
          await store.addRect(pdfX, pdfY, pdfW, pdfH)
          break
        case 'ellipse': {
          const cx = pdfX + pdfW / 2
          const cy = pdfY + pdfH / 2
          await store.addEllipse(cx, cy, pdfW / 2, pdfH / 2)
          break
        }
        case 'link':
          $q.dialog({
            title: 'Add Link',
            prompt: { model: 'https://', type: 'url', label: 'URL' },
            cancel: true,
          }).onOk(async (url: string) => {
            if (!url) return
            await store.addLink(pdfX, pdfY, pdfW, pdfH, url)
          })
          break
        case 'text':
          $q.dialog({
            title: 'Add Text Box',
            prompt: { model: '', type: 'textarea', label: 'Text content' },
            cancel: true,
          }).onOk(async (text: string) => {
            if (!text.trim()) return
            try {
              await store.addTextBox(pdfX, pdfY, pdfW, pdfH, text)
            } catch (err) {
              $q.notify({ type: 'negative', message: String(err) })
            }
          })
          break
      }
    } catch (err) {
      $q.notify({ type: 'negative', message: String(err) })
    }
  }

  async function onClick(e: MouseEvent) {
    if (store.tool !== 'note') return
    const h = canvasH.value
    if (h === 0) return
    const { x, y } = svgCoords(e)
    const pdf = screenToPdf(x, y, h, store.scale)

    $q.dialog({
      title: 'Add Note',
      prompt: { model: '', type: 'textarea', label: 'Note text' },
      cancel: true,
    }).onOk(async (text: string) => {
      if (!text.trim()) return
      try {
        await store.addNote(pdf.x, pdf.y, text)
      } catch (err) {
        $q.notify({ type: 'negative', message: String(err) })
      }
    })
  }

  return { drag, onMouseDown, onMouseMove, onMouseUp, onClick, isRectTool, isLineTool }
}
