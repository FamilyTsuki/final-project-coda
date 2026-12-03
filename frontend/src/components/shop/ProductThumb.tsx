import { GearIcon } from '../ui/GearIcon'
import '../../assets/css/shop.css'

export function ProductThumb({ className }: { className?: string }) {
  return (
    <div className={['product-thumb', className].filter(Boolean).join(' ')} aria-hidden="true">
      <GearIcon className="product-thumb__gear product-thumb__gear--big" />
      <GearIcon className="product-thumb__gear product-thumb__gear--small" teeth={8} />
    </div>
  )
}
