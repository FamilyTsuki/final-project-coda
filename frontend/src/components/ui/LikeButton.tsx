import '../../assets/css/ui.css'

type LikeButtonProps = {
  productName: string
  count: number | undefined
  liked: boolean
  disabled?: boolean
  onToggle: () => void
}

export function LikeButton({ productName, count, liked, disabled = false, onToggle }: LikeButtonProps) {
  return (
    <button
      type="button"
      className="like"
      aria-pressed={liked}
      disabled={disabled}
      onClick={onToggle}
      aria-label={`${liked ? 'Retirer mon vote pour' : 'Voter pour'} ${productName}${count === undefined ? '' : `, ${count} votes`}`}
    >
      <i className={liked ? 'fa-solid fa-thumbs-up' : 'fa-regular fa-thumbs-up'} aria-hidden="true" />
      {count !== undefined && <span aria-hidden="true">{count}</span>}
    </button>
  )
}
