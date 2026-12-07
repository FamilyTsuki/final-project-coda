type Stop = [number, string, number?]

function Stops({ list }: { list: Stop[] }) {
  return (
    <>
      {list.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
      ))}
    </>
  )
}

export function Definitions() {
  return (
    <svg className="machinery__defs" width={0} height={0} focusable="false">
      <defs>
        <linearGradient id="mach-copper-v">
          <Stops
            list={[
              [0, '#4a2410'],
              [0.4, '#b8733a'],
              [0.6, '#e9a66a'],
              [1, '#4a2410'],
            ]}
          />
        </linearGradient>
        <linearGradient id="mach-brass-v">
          <Stops
            list={[
              [0, '#5a4214'],
              [0.45, '#c9a03a'],
              [0.6, '#f6d98b'],
              [1, '#5a4214'],
            ]}
          />
        </linearGradient>
        <linearGradient id="mach-brass-h" x2="0" y2="1">
          <Stops
            list={[
              [0, '#f6d98b'],
              [0.5, '#c9a03a'],
              [1, '#5a4214'],
            ]}
          />
        </linearGradient>
        <linearGradient id="mach-brass" y2="1">
          <Stops
            list={[
              [0, '#f6d98b'],
              [0.5, '#c9a03a'],
              [1, '#7a5a1c'],
            ]}
          />
        </linearGradient>
        <linearGradient id="mach-copper" y2="1">
          <Stops
            list={[
              [0, '#b8733a'],
              [0.5, '#9a5e2e'],
              [1, '#6e3a18'],
            ]}
          />
        </linearGradient>
        <radialGradient id="mach-dial" cx=".45" cy=".4" r=".6">
          <Stops
            list={[
              [0, '#fbf2dc'],
              [1, '#d9c4a0'],
            ]}
          />
        </radialGradient>
        <linearGradient id="mach-mist-fade" x2="0" y2="1">
          <Stops
            list={[
              [0, '#6b5446', 0],
              [0.5, '#6b5446', 0.32],
              [1, '#6b5446', 0],
            ]}
          />
        </linearGradient>
        <pattern id="mach-rivets" width="180" height="140" patternUnits="userSpaceOnUse">
          <rect x="1" y="1" width="178" height="138" fill="none" stroke="#2e1e13" strokeWidth="2" />
          <path
            d="M10 10 H170 M10 130 H170"
            stroke="#3d2818"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="0 80"
          />
        </pattern>
        <pattern
          id="mach-danger"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="14" height="28" fill="#d8a32e" />
          <rect x="14" width="14" height="28" fill="#1a1006" />
        </pattern>
      </defs>
    </svg>
  )
}
