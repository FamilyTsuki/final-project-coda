import { ngon, pts, seeded } from '../geometry'
import { Block, Crate, Door, Screens } from '../RoomFurniture'
import { RoomShell } from '../RoomShell'
import { TONES } from '../tones'
import { Frame } from './Frame'

export function Commandement() {
  const rand = seeded(11)
  return (
    <Frame>
      <RoomShell id="commandement" tone={TONES.bunker}>
        <rect x="620" y="390" width="360" height="190" fill="#5a3214" />
        <rect x="632" y="402" width="336" height="166" fill="#8a5a2c" />
        {Array.from({ length: 7 }, (_, index) => {
          let noteFill = '#e8c890'
          if (index % 3) {
            noteFill = '#f0e0b0'
          }
          return (
            <rect
              key={index}
              x={650 + index * 44}
              y={420 + (index % 2) * 44 + rand() * 20}
              width="34"
              height="42"
              fill={noteFill}
              transform={`rotate(${(rand() - 0.5) * 10} ${667 + index * 44} 450)`}
            />
          )
        })}
        <Block x={340} y={630} width={150} height={70} color="#1a0d05" />
        <Screens x={350} y={586} count={3} color="#a8f0e0" width={40} />
        <Door x={1110} width={150} height={240} />

        <polygon
          points={pts([
            [560, 760],
            [1040, 760],
            [1110, 830],
            [490, 830],
          ])}
          fill="#e8d8b0"
        />
        <polygon
          points={pts([
            [490, 830],
            [1110, 830],
            [1110, 846],
            [490, 846],
          ])}
          fill="#8a6a3a"
        />
        {[620, 760, 900].map((x) => (
          <rect key={x} x={x} y="782" width="14" height="14" fill="#b8301a" />
        ))}
        {[520, 1060].map((x) => (
          <rect key={x} x={x} y="846" width="14" height="60" fill="#3a1d0a" />
        ))}
      </RoomShell>
    </Frame>
  )
}

export function Radio() {
  return (
    <Frame>
      <RoomShell id="radio" tone={TONES.bunker}>
        {[380, 460, 540].map((y) => (
          <g key={y}>
            <polygon points={ngon(390, y, 22, 12)} fill="#1a0d05" />
            <polygon points={ngon(390, y, 16, 12)} fill="none" stroke="#a0632c" strokeWidth="3" />
          </g>
        ))}

        {[560, 760].map((x) => (
          <g key={x}>
            <Block x={x} y={620} width={170} height={80} color="#1d1008" />
            {[0, 1, 2].map((index) => (
              <rect
                key={index}
                x={x + 14 + index * 52}
                y="580"
                width="42"
                height="28"
                fill="#f0dca0"
                className="decor2d__screen"
              />
            ))}
            {[0, 1, 2, 3].map((index) => (
              <rect
                key={index}
                x={x + 20 + index * 38}
                y="650"
                width="6"
                height="6"
                fill="#e04020"
              />
            ))}
          </g>
        ))}
        <Door x={1080} width={150} height={240} />

        <polygon points={ngon(640, 780, 46, 12)} fill="#1a0d05" />
        <polygon points={ngon(640, 780, 20, 12)} fill="#3a2010" />
        <Block x={1120} y={760} width={110} height={60} color="#2a1408" />
      </RoomShell>
    </Frame>
  )
}

export function Archives() {
  return (
    <Frame>
      <RoomShell id="archives" tone={TONES.bunker}>
        {[360, 560, 760].map((x) => (
          <g key={x}>
            <rect x={x} y="470" width="180" height="230" fill="#1a0d05" />
            {[530, 590, 650].map((y) => (
              <g key={y}>
                <rect x={x} y={y} width="180" height="7" fill="#a0632c" />
                {Array.from({ length: 9 }, (_, index) => (
                  <rect
                    key={index}
                    x={x + 6 + index * 19}
                    y={y - 32}
                    width="15"
                    height="32"
                    fill={['#c8a062', '#e8dcc0', '#a8783a'][index % 3]}
                  />
                ))}
              </g>
            ))}
          </g>
        ))}
        <Door x={1060} width={150} height={240} />
        <Crate x={1150} y={760} size={52} />
        <Block x={1230} y={800} width={150} height={14} color="#6a3a16" />
        <rect x="1250" y="784" width="60" height="10" fill="#e8dcc0" />
      </RoomShell>
    </Frame>
  )
}
