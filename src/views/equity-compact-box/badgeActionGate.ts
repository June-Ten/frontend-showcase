/** True when a ± click may start collapse, expand, or lazy-load. */
export function canStartCompactBoxTreeAction(
  lazyLoadingNodeId: string | null,
  visibilityAnimating: boolean,
): boolean {
  return lazyLoadingNodeId === null && !visibilityAnimating
}

/**
 * Hold the lazy-load lock for the whole fetch + insert + expand sequence.
 * Releasing it when the network returns (before addChildrenData) lets a
 * second click double-insert the same children.
 */
export async function withCompactBoxLazyLoad<T>(options: {
  setLock: (nodeId: string | null) => void
  nodeId: string
  run: () => Promise<T>
}): Promise<T> {
  options.setLock(options.nodeId)
  try {
    return await options.run()
  } finally {
    options.setLock(null)
  }
}
