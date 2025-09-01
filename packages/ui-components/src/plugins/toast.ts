import { App, InjectionKey, reactive, readonly } from 'vue'
import { createVNode, render } from 'vue'
import ToastHost from '../components/message/ToastHost.vue'

export type ToastType = 'success' | 'error' | 'info' | 'warning'
export type ToastPosition =
  | 'top-right' | 'top-left' | 'top-center'
  | 'bottom-right' | 'bottom-left' | 'bottom-center'

export interface ToastOptions {
  id?: string
  type?: ToastType
  title?: string
  message?: string
  duration?: number       // 0 ou negativo = sem auto-close
  icon?: string | null    // ex: "heroicons-outline:check-circle"
  actions?: Array<{ label: string; icon?: string; onClick?: () => void }>
  showProgress?: boolean
  position?: ToastPosition
}

type InternalToast = Required<Omit<ToastOptions, 'id'>> & { id: string }

export const toastStore = reactive({
  stacks: {
    'top-right':    [] as InternalToast[],
    'top-left':     [] as InternalToast[],
    'top-center':   [] as InternalToast[],
    'bottom-right': [] as InternalToast[],
    'bottom-left':  [] as InternalToast[],
    'bottom-center':[] as InternalToast[],
  }
})

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

const defaultOptions: Required<Omit<ToastOptions, 'id'>> = {
  type: 'info',
  title: '',
  message: '',
  duration: 3000,
  icon: null,
  actions: [],
  showProgress: true,
  position: 'top-right'
}

export function push(opts: ToastOptions) {
  const id = opts.id ?? uid()
  const t: InternalToast = { id, ...defaultOptions, ...opts }

  toastStore.stacks[t.position].unshift(t)

  if (t.duration > 0) {
    // auto-remove também aqui como fallback (o item também se auto-remove no componente pelo close)
    window.setTimeout(() => remove(id), t.duration + 1000)
  }
  return id
}

export function remove(id: string) {
  (Object.keys(toastStore.stacks) as ToastPosition[]).forEach(pos => {
    const idx = toastStore.stacks[pos].findIndex(t => t.id === id)
    if (idx >= 0) toastStore.stacks[pos].splice(idx, 1)
  })
}

export const toast = {
  show: (o: ToastOptions) => push(o),
  success: (message: string, o: Partial<ToastOptions> = {}) =>
    push({ ...o, type: 'success', message }),
  error: (message: string, o: Partial<ToastOptions> = {}) =>
    push({ ...o, type: 'error', message }),
  info: (message: string, o: Partial<ToastOptions> = {}) =>
    push({ ...o, type: 'info', message }),
  warning: (message: string, o: Partial<ToastOptions> = {}) =>
    push({ ...o, type: 'warning', message }),
  remove
}

const TOAST_KEY: InjectionKey<typeof toast> = Symbol('ui-toast')

export function useToast() {
  // como é um singleton, retornar direto mantém simples
  return toast
}

export const ToastPlugin = {
  install(app: App) {
    // provide (se alguém quiser inject)
    app.provide(TOAST_KEY, toast)

    // montar o Host programaticamente
    const mountPoint = document.createElement('div')
    document.body.appendChild(mountPoint)
    const vnode = createVNode(ToastHost)
    render(vnode, mountPoint)
  }
}
