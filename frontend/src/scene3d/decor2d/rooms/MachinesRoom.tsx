import { gearPoints, mix, ngon, pts, shade } from '../geometry'
import { Block, Screens } from '../RoomFurniture'
import { RoomShell } from '../RoomShell'
import { TONES } from '../tones'
import { Frame } from './Frame'

function Gear({
  x,
  y,
  r: radius,
  teeth,
  color,
  reverse,
}: {
  x: number
  y: number
  r: number
  teeth: number
  color: string
  reverse?: boolean
}) {
  let cls = 'decor2d__spin'
  if (reverse) {
    cls = 'decor2d__spin decor2d__spin--reverse'
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={cls}>
        <polygon points={gearPoints(teeth, radius * 0.84, radius)} fill={color} />
        <polygon points={ngon(0, 0, radius * 0.7, teeth)} fill={shade(color, 1.12)} />
        {Array.from({ length: 6 }, (_, index) => {
          const first = (index / 6) * Math.PI * 2
          return (
            <polygon
              key={index}
              points={pts([
                [0, 0],
                [Math.cos(first) * radius * 0.7, Math.sin(first) * radius * 0.7],
                [Math.cos(first + 1.047) * radius * 0.7, Math.sin(first + 1.047) * radius * 0.7],
              ])}
              fill={shade(color, 0.86 + (index % 3) * 0.1)}
            />
          )
        })}
        <polygon points={ngon(0, 0, radius * 0.2, 8)} fill={shade(color, 0.45)} />
      </g>
    </g>
  )
}

export function Machines() {
  const bands = 9
  const bx = 1075
  const bw = 240
  return (
    <Frame>
      <RoomShell id="machines" tone={TONES.machines}>
        <Gear x={510} y={460} r={170} teeth={22} color="#b8621c" />
        <Gear x={765} y={525} r={110} teeth={16} color="#a8380e" reverse />
        <Gear x={888} y={416} r={72} teeth={12} color="#d8902a" />

        <polygon
          points={pts([
            [1110, 300],
            [1280, 300],
            [1315, 360],
            [1075, 360],
          ])}
          fill="#6e2a0c"
        />
        {Array.from({ length: bands }, (_, index) => {
          const x = bx + (bw / bands) * index
          const light = Math.max(0, Math.cos(((index + 0.5) / bands - 0.3) * Math.PI))
          return (
            <rect
              key={index}
              x={x}
              y="350"
              width={bw / bands + 0.5}
              height="390"
              fill={mix('#5a1a06', '#f0904a', light)}
            />
          )
        })}
        {[460, 560, 650].map((y) => (
          <rect key={y} x={bx - 4} y={y} width={bw + 8} height="10" fill="#e0a050" />
        ))}
        <rect x="1188" y="668" width="72" height="54" fill="#ffd58a" className="decor2d__screen" />
        <rect x="1180" y="180" width="26" height="130" fill="#3a1606" />
        <polygon
          points={pts([
            [1176, 170],
            [1200, 140],
            [1226, 160],
            [1214, 182],
          ])}
          fill="#e8d8c4"
          opacity="0.35"
          className="decor2d__steam"
        />
        <rect x="1060" y="740" width="270" height="30" fill="#1a0803" />

        <Screens x={700} y={642} count={3} color="#ffe2a0" width={50} />
        <Block x={684} y={700} width={214} height={114} color="#140602" />
        {[0, 1, 2, 3, 4].map((index) => (
          <rect key={index} x={710 + index * 34} y="712" width="6" height="6" fill="#e04020" />
        ))}
      </RoomShell>
    </Frame>
  )
}

export function Superviseur() {
  return (
    <Frame>
      <RoomShell id="superviseur" tone={TONES.superviseur}>
        <rect x="380" y="250" width="840" height="470" fill="#0a0604" />
        <rect x="410" y="276" width="780" height="420" fill="#0f5a3a" className="decor2d__screen" />
        {Array.from({ length: 35 }, (_, index) => (
          <rect key={index} x="410" y={278 + index * 12} width="780" height="5" fill="#0a3a26" />
        ))}
        <ellipse cx="800" cy="330" rx="200" ry="90" fill="#8affc8" opacity="0.18" />
        {[0, 1, 2, 3, 4].map((index) => {
          let ledFill = '#3a2a20'
          if (index % 2) {
            ledFill = '#e04020'
          }
          return (
            <rect key={index} x={590 + index * 100} y="740" width="16" height="10" fill={ledFill} />
          )
        })}
      </RoomShell>
    </Frame>
  )
}
