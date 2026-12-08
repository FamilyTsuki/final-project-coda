import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import '../../assets/css/plateSelect.css'

export type PlateOption = { value: string; label: string }

type PlateSelectProps = {
  label: string
  options: PlateOption[]
  value: string
  onChange: (value: string) => void
  labelClassName?: string
  buttonClassName?: string
}

export function PlateSelect({
  label,
  options,
  value,
  onChange,
  labelClassName,
  buttonClassName,
}: PlateSelectProps) {
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  let selectedIndex = options.findIndex((option) => option.value === value)
  if (selectedIndex === -1) {
    selectedIndex = 0
  }

  function openList() {
    setActiveIndex(selectedIndex)
    setIsClosing(false)
    setIsOpen(true)
  }

  function closeList() {
    setIsOpen(false)
    setIsClosing(true)
  }

  function selectOption(index: number) {
    onChange(options[index].value)
    closeList()
    buttonRef.current?.focus()
  }

  function moveActive(direction: number) {
    let next = activeIndex + direction
    if (next < 0) {
      next = options.length - 1
    }
    if (next >= options.length) {
      next = 0
    }
    setActiveIndex(next)
  }

  function changeSelection(direction: number) {
    let next = selectedIndex + direction
    if (next < 0) {
      next = options.length - 1
    }
    if (next >= options.length) {
      next = 0
    }
    onChange(options[next].value)
  }

  useEffect(() => {
    if (!isOpen) {
      return
    }
    listRef.current?.focus()
    function closeOnOutsideClick(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeList()
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [isOpen])

  function handleButtonClick() {
    if (isOpen) {
      closeList()
    } else {
      openList()
    }
  }

  function handleButtonKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openList()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      changeSelection(1)
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      changeSelection(-1)
    }
  }

  function handleListKey(event: KeyboardEvent) {
    if (event.key === 'Tab') {
      closeList()
      return
    }
    event.preventDefault()
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      moveActive(1)
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      moveActive(-1)
    }
    if (event.key === 'Home') {
      setActiveIndex(0)
    }
    if (event.key === 'End') {
      setActiveIndex(options.length - 1)
    }
    if (event.key === 'Enter' || event.key === ' ') {
      selectOption(activeIndex)
    }
    if (event.key === 'Escape') {
      closeList()
      buttonRef.current?.focus()
    }
  }

  function handleAnimationEnd() {
    if (isClosing) {
      setIsClosing(false)
    }
  }

  let phase = 'closed'
  if (isOpen) {
    phase = 'open'
  }
  if (isClosing) {
    phase = 'closing'
  }

  return (
    <div className="plate-select" ref={rootRef}>
      <span id={`${id}-label`} className={labelClassName}>
        {label}
      </span>
      <div className="plate-select__field">
        <button
          ref={buttonRef}
          id={`${id}-button`}
          type="button"
          className={`plate-select__button ${buttonClassName}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          aria-labelledby={`${id}-label ${id}-button`}
          onClick={handleButtonClick}
          onKeyDown={handleButtonKey}
        >
          {options[selectedIndex].label}
        </button>
        <ul
          ref={listRef}
          id={`${id}-list`}
          className="plate-select__list"
          role="listbox"
          tabIndex={-1}
          hidden={phase === 'closed'}
          data-phase={phase}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={`${id}-option-${activeIndex}`}
          style={{ '--n': options.length } as CSSProperties}
          onKeyDown={handleListKey}
          onAnimationEnd={handleAnimationEnd}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              data-active={index === activeIndex}
              className="plate-select__plate"
              style={{ '--i': index } as CSSProperties}
              onPointerEnter={() => setActiveIndex(index)}
              onClick={() => selectOption(index)}
            >
              {option.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
