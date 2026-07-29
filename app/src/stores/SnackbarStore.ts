import { defineStore } from 'pinia'
import { ref } from 'vue'

export type SnackbarType = 'success' | 'error' | 'warning' | 'info'

const COLOR_MAP: Record<SnackbarType, string> = {
  success: 'success',
  error: 'danger',
  warning: 'warning',
  info: 'info',
}

/** App-wide toast messages. Mutation errors are funnelled here from main.ts. */
export const useSnackbarStore = defineStore('snackbar', () => {
  const visible = ref(false)
  const text = ref('')
  const type = ref<SnackbarType>('success')
  const timeout = ref(6000)

  function show(message: string, snackbarType: SnackbarType = 'success', duration = 6000) {
    text.value = message
    type.value = snackbarType
    timeout.value = duration
    visible.value = true
  }

  const showSuccess = (message: string, duration?: number) => show(message, 'success', duration)
  const showError = (message: string, duration?: number) => show(message, 'error', duration)
  const showWarning = (message: string, duration?: number) => show(message, 'warning', duration)
  const showInfo = (message: string, duration?: number) => show(message, 'info', duration)

  function hide() {
    visible.value = false
  }

  const getColor = () => COLOR_MAP[type.value]

  return {
    visible,
    text,
    type,
    timeout,
    show,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hide,
    getColor,
  }
})
