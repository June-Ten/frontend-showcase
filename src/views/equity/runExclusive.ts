/** Serialize async work so a new task starts only after the previous one settles. */
export function createExclusiveRunner() {
  let queue: Promise<void> = Promise.resolve()

  return function runExclusive(task: () => Promise<void>) {
    const run = queue.then(task, task)
    queue = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }
}
