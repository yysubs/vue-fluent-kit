import { computed, shallowReactive } from 'vue'
import type {
  MessageBubbleBindings,
  MessageBubbleIntent,
  MessageBubbleShortcutOptions,
  MessageBubbleShowOptions,
  MessageBubbleState,
  UseMessageBubbleReturn,
} from './types'

const DEFAULT_DURATION_MS = 1800
const DEFAULT_OFFSET_PX = 6

/**
 * 创建命令式锚点提示气泡控制器，
 * 将返回的 bubbleProps 通过 v-bind 传给 <VfkMessageBubble /> 后即可按语义快捷调用。
 */
export function useMessageBubble(): UseMessageBubbleReturn {
  const state = shallowReactive<MessageBubbleState>({
    open: false,
    anchor: null,
    message: '',
    intent: 'neutral',
    placement: 'top',
    withArrow: true,
    offset: DEFAULT_OFFSET_PX,
    duration: DEFAULT_DURATION_MS,
    closeOnInteract: true,
    closeOnEscape: true,
    teleport: true,
    teleportTo: undefined,
    role: undefined,
    surfaceClass: undefined,
    surfaceStyle: undefined,
    ariaLabel: undefined,
    triggerKey: 0,
  })

  function show(message: string, options: MessageBubbleShowOptions = {}): void {
    state.message = message
    state.anchor = options.anchor ?? null
    state.intent = options.intent ?? 'neutral'
    state.placement = options.placement ?? 'top'
    state.withArrow = options.withArrow ?? true
    state.offset = options.offset ?? DEFAULT_OFFSET_PX
    state.duration = options.duration ?? DEFAULT_DURATION_MS
    state.closeOnInteract = options.closeOnInteract ?? true
    state.closeOnEscape = options.closeOnEscape ?? true
    state.teleport = options.teleport ?? true
    state.teleportTo = options.teleportTo
    state.role = options.role
    state.surfaceClass = options.surfaceClass
    state.surfaceStyle = options.surfaceStyle
    state.ariaLabel = options.ariaLabel
    state.triggerKey += 1
    state.open = true
  }

  function shortcut(intent: MessageBubbleIntent) {
    return (message: string, options: MessageBubbleShortcutOptions = {}) => {
      show(message, { ...options, intent })
    }
  }

  function hide(): void {
    state.open = false
  }

  const bubbleProps = computed<MessageBubbleBindings>(() => ({
    modelValue: state.open,
    anchor: state.anchor,
    message: state.message,
    intent: state.intent,
    placement: state.placement,
    withArrow: state.withArrow,
    offset: state.offset,
    duration: state.duration,
    closeOnInteract: state.closeOnInteract,
    closeOnEscape: state.closeOnEscape,
    teleport: state.teleport,
    teleportTo: state.teleportTo,
    role: state.role,
    surfaceClass: state.surfaceClass,
    surfaceStyle: state.surfaceStyle,
    ariaLabel: state.ariaLabel,
    triggerKey: state.triggerKey,
    'onUpdate:modelValue': (open: boolean) => {
      state.open = open
    },
  }))

  return {
    state,
    bubbleProps,
    show,
    neutral: shortcut('neutral'),
    info: shortcut('info'),
    success: shortcut('success'),
    warning: shortcut('warning'),
    error: shortcut('error'),
    hide,
  }
}
