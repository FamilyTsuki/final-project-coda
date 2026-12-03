import { GearIcon } from './GearIcon'
import '../../assets/css/ui.css'

export function GearSpinner({ label = 'Chargement en cours…' }: { label?: string }) {
  return (
    <div className="spinner" role="status" aria-live="polite">
      <div className="spinner__gears" aria-hidden="true">
        <GearIcon className="spinner__gear spinner__gear--brass" />
        <GearIcon className="spinner__gear spinner__gear--copper" teeth={8} />
      </div>
      <span>{label}</span>
    </div>
  )
}
