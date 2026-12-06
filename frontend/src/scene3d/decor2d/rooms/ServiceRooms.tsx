import { ngon, pts } from '../geometry'
import { Block, Crate, Door, Screens } from '../RoomFurniture'
import { RoomShell } from '../RoomShell'
import { TONES } from '../tones'
import { Frame } from './Frame'

export function Comptoir() {
  return (
    <Frame>
      <RoomShell id="comptoir" tone={TONES.bunker}>
        <Door x={330} width={130} height={220} />
        <rect x="510" y="440" width="560" height="260" fill="#3a1a08" />
        {[500, 580, 660].map((y) => (
          <g key={y}>
            <rect x="510" y={y} width="560" height="8" fill="#a0632c" />
            {Array.from({ length: 12 }, (_, index) => {
              let bottleFill = '#8aa86a'
              if (index % 3) {
                bottleFill = '#6f8f5a'
              }
              return (
                <polygon
                  key={index}
                  points={pts([
                    [530 + index * 44, y],
                    [534 + index * 44, y - 30],
                    [540 + index * 44, y - 30],
                    [544 + index * 44, y],
                  ])}
                  fill={bottleFill}
                />
              )
            })}
          </g>
        ))}
        <rect x="510" y="440" width="560" height="10" fill="#b8733a" />

        <rect x="690" y="292" width="220" height="30" fill="#a8521c" />
        <rect x="696" y="298" width="208" height="18" fill="#c9733a" />

        <Block x={1150} y={520} width={110} height={180} color="#2a4a1c" />
        <rect x="1162" y="540" width="86" height="64" fill="#0d2a10" />
        <rect x="1168" y="546" width="74" height="52" fill="#b8ff8a" className="decor2d__screen" />
        <rect x="1140" y="470" width="130" height="34" fill="#1a2a10" />
        <rect x="1146" y="476" width="118" height="22" fill="#9aff6a" opacity="0.85" />

        <rect x="-20" y="740" width="1640" height="34" fill="#1f1410" />
        <rect x="-20" y="740" width="1640" height="6" fill="#4a3020" />
        {Array.from({ length: 17 }, (_, index) => (
          <polygon key={index} points={ngon(index * 100 + 20, 757, 10, 8)} fill="#3a2a20" />
        ))}
        {[200, 700, 1400].map((x) => (
          <rect key={x} x={x} y="774" width="18" height="140" fill="#140c08" />
        ))}
      </RoomShell>
    </Frame>
  )
}

export function Sas() {
  return (
    <Frame>
      <RoomShell id="sas" tone={TONES.bunker}>
        <Door x={420} width={160} height={260} />

        <Block x={620} y={600} width={240} height={100} color="#2a1608" />
        <Screens x={640} y={540} count={3} color="#a8f0e0" width={56} />

        {[920, 1010].map((x) => (
          <rect key={x} x={x} y="590" width="70" height="14" fill="#c9a03a" />
        ))}
        <rect x="1110" y="520" width="44" height="180" fill="#3a3020" />
        <rect x="1110" y="520" width="12" height="180" fill="#5a4a30" />

        {[0, 1, 2, 3].map((index) => (
          <polygon
            key={index}
            points={pts([
              [420 + index * 60, 720],
              [460 + index * 60, 720],
              [430 + index * 60, 750],
              [390 + index * 60, 750],
            ])}
            fill="#e0a030"
          />
        ))}

        {[
          [560, 800],
          [680, 800],
          [800, 800],
          [620, 860],
          [740, 860],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <polygon
              points={pts([
                [x - 62, y],
                [x - 54, y - 30],
                [x + 54, y - 30],
                [x + 62, y],
                [x + 50, y + 22],
                [x - 50, y + 22],
              ])}
              fill="#a07a44"
            />
            <polygon
              points={pts([
                [x - 54, y - 30],
                [x + 54, y - 30],
                [x + 62, y],
                [x - 62, y],
              ])}
              fill="#c8a062"
            />
          </g>
        ))}
      </RoomShell>
    </Frame>
  )
}

