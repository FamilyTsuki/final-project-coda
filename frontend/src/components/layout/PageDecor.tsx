import { Definitions } from '../home/machinery/Definitions'
import { Gear } from '../home/machinery/Parts'
import '../../assets/css/machinery.css'

export function PageDecor() {
  return (
    <div className="page-decor" aria-hidden="true">
      <Definitions />
      <svg className="page-decor__corner page-decor__corner--bottom" viewBox="0 0 600 600" focusable="false">
        <Gear x={170} y={430} radius={230} duration={90} />
        <Gear x={470} y={520} radius={120} duration={47} reverse tint="copper" />
      </svg>
      <svg className="page-decor__corner page-decor__corner--top" viewBox="0 0 600 600" focusable="false">
        <Gear x={430} y={170} radius={200} duration={80} reverse tint="copper" />
        <Gear x={140} y={110} radius={110} duration={44} />
      </svg>
    </div>
  )
}
