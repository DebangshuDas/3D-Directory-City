export interface CarInputState {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
}

export const carInput: CarInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
}

const KEY_MAP: Record<string, keyof CarInputState> = {
  ArrowUp: 'forward',
  ArrowDown: 'backward',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'forward',
  s: 'backward',
  a: 'left',
  d: 'right',
}

let listenersAttached = false

export function attachCarKeyboard(): () => void {
  if (listenersAttached) return () => undefined
  listenersAttached = true

  const onKeyDown = (e: KeyboardEvent) => {
    const key = KEY_MAP[e.key]
    if (!key) return
    e.preventDefault()
    carInput[key] = true
  }

  const onKeyUp = (e: KeyboardEvent) => {
    const key = KEY_MAP[e.key]
    if (!key) return
    e.preventDefault()
    carInput[key] = false
  }

  const onBlur = () => {
    carInput.forward = false
    carInput.backward = false
    carInput.left = false
    carInput.right = false
  }

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)

  return () => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
    listenersAttached = false
  }
}

export const CAR_MAX_SPEED = 22
export const CAR_ACCEL = 38
export const CAR_FRICTION = 18
export const CAR_TURN_SPEED = 2.4
