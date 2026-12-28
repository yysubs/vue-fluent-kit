export interface OverlayMutexEntry {
  /** 返回当前浮层的触发锚点节点 */
  getAnchor: () => Node | null
  /** 返回当前浮层的弹出表面节点 */
  getSurface: () => Node | null
  /** 关闭当前浮层 */
  close: () => void
}

export interface OverlayMutexHandle {
  /** 注销当前浮层 */
  unregister: () => void
}

interface ActiveOverlayNode {
  entry: OverlayMutexEntry
  parent: ActiveOverlayNode | null
}

const activeOverlays: ActiveOverlayNode[] = []

function nodeContains(container: Node | null, target: Node | null): boolean {
  if (!container || !target) {
    return false
  }
  return container === target || container.contains(target)
}

function findParentNode(anchor: Node | null): ActiveOverlayNode | null {
  if (!anchor) {
    return null
  }
  for (let i = activeOverlays.length - 1; i >= 0; i -= 1) {
    const candidate = activeOverlays[i]
    if (
      nodeContains(candidate.entry.getAnchor(), anchor) ||
      nodeContains(candidate.entry.getSurface(), anchor)
    ) {
      return candidate
    }
  }
  return null
}

function collectAncestors(node: ActiveOverlayNode | null): Set<ActiveOverlayNode> {
  const ancestors = new Set<ActiveOverlayNode>()
  let current = node
  while (current && !ancestors.has(current)) {
    ancestors.add(current)
    current = current.parent
  }
  return ancestors
}

function removeNode(target: ActiveOverlayNode): void {
  const idx = activeOverlays.indexOf(target)
  if (idx >= 0) {
    activeOverlays.splice(idx, 1)
  }
}

/**
 * 将已打开的顶层浮层登记到共享互斥栈，并自动关闭非祖先的其他已打开浮层。
 * @param entry 浮层锚点、表面与关闭回调
 * @returns 用于在浮层关闭或卸载时注销的句柄
 */
export function registerOpenOverlay(entry: OverlayMutexEntry): OverlayMutexHandle {
  for (let i = activeOverlays.length - 1; i >= 0; i -= 1) {
    if (activeOverlays[i].entry === entry) {
      activeOverlays.splice(i, 1)
    }
  }

  const parent = findParentNode(entry.getAnchor())
  const ancestors = collectAncestors(parent)
  const snapshot = activeOverlays.slice().reverse()

  for (const candidate of snapshot) {
    if (ancestors.has(candidate)) {
      continue
    }
    if (!activeOverlays.includes(candidate)) {
      continue
    }
    removeNode(candidate)
    candidate.entry.close()
  }

  const node: ActiveOverlayNode = { entry, parent }
  activeOverlays.push(node)

  let active = true
  return {
    unregister: () => {
      if (!active) {
        return
      }
      active = false
      removeNode(node)
    },
  }
}
