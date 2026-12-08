import { useEffect, useRef, useState } from 'react'
import { Definitions } from './machinery/Definitions'
import { Side } from './machinery/Side'
import '../../assets/css/machinery.css'

const WIDE_SCREEN = '(min-width: 1024px)'

export function Machinery() {
  const frameRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(0)
  const [wide, setWide] = useState(window.matchMedia(WIDE_SCREEN).matches)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) {
      return
    }

    const observer = new ResizeObserver((entries) => {
      setHeight(Math.round(entries[0].contentRect.height))
    })
    observer.observe(frame)

    const screen = window.matchMedia(WIDE_SCREEN)
    function updateWide() {
      setWide(screen.matches)
    }
    screen.addEventListener('change', updateWide)

    return () => {
      observer.disconnect()
      screen.removeEventListener('change', updateWide)
    }
  }, [])

  return (
    <div className="machinery" aria-hidden="true" ref={frameRef}>
      <Definitions />
      <Side height={height} side="left" wide={wide} />
      <Side height={height} side="right" wide={wide} />
    </div>
  )
}
