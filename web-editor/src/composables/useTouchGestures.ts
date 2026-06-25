import { onMounted, onUnmounted, type Ref } from 'vue'

export function useTouchGestures(
  containerRef: Ref<HTMLElement | null>,
  onPinchZoom: (newScale: number) => void,
  getScale: () => number,
): void {
  let initialDistance = 0
  let initialScale = 1

  function getDistance(touches: TouchList): number {
    const dx = touches[0]!.clientX - touches[1]!.clientX
    const dy = touches[0]!.clientY - touches[1]!.clientY
    return Math.hypot(dx, dy)
  }

  function onTouchStart(e: TouchEvent): void {
    if (e.touches.length === 2) {
      initialDistance = getDistance(e.touches)
      initialScale = getScale()
    }
  }

  function onTouchMove(e: TouchEvent): void {
    if (e.touches.length !== 2) return
    e.preventDefault()
    const dist = getDistance(e.touches)
    const newScale = (dist / initialDistance) * initialScale
    onPinchZoom(Math.max(0.25, Math.min(5.0, newScale)))
  }

  onMounted(() => {
    const el = containerRef.value
    if (!el) return
    el.addEventListener('touchstart', onTouchStart, { passive: false })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
  })

  onUnmounted(() => {
    const el = containerRef.value
    if (!el) return
    el.removeEventListener('touchstart', onTouchStart)
    el.removeEventListener('touchmove', onTouchMove)
  })
}
