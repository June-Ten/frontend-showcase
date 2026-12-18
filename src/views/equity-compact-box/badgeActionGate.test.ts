import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  canStartCompactBoxTreeAction,
  withCompactBoxLazyLoad,
} from './badgeActionGate.ts'

describe('canStartCompactBoxTreeAction', () => {
  it('allows a click when the tree is idle', () => {
    assert.equal(canStartCompactBoxTreeAction(null, false), true)
  })

  it('blocks a click while a lazy-load lock is held', () => {
    assert.equal(canStartCompactBoxTreeAction('up-l1-main', false), false)
  })

  it('blocks a click while collapse/expand is animating', () => {
    assert.equal(canStartCompactBoxTreeAction(null, true), false)
  })
})

describe('withCompactBoxLazyLoad', () => {
  it('keeps the lock until fetch+expand work finishes so a second click cannot start', async () => {
    let lock: string | null = null
    let release!: () => void
    const inFlight = new Promise<void>((resolve) => {
      release = resolve
    })

    const first = withCompactBoxLazyLoad({
      setLock: (id) => {
        lock = id
      },
      nodeId: 'up-l1-main',
      run: () => inFlight,
    })

    assert.equal(lock, 'up-l1-main')
    assert.equal(canStartCompactBoxTreeAction(lock, false), false)

    let secondStarted = false
    if (canStartCompactBoxTreeAction(lock, false)) {
      secondStarted = true
    }
    assert.equal(secondStarted, false)

    release()
    await first
    assert.equal(lock, null)
    assert.equal(canStartCompactBoxTreeAction(lock, false), true)
  })

  it('releases the lock when the work throws so a later click can retry', async () => {
    let lock: string | null = null

    await assert.rejects(
      () =>
        withCompactBoxLazyLoad({
          setLock: (id) => {
            lock = id
          },
          nodeId: 'down-l1-c',
          run: async () => {
            throw new Error('network')
          },
        }),
      /network/,
    )

    assert.equal(lock, null)
    assert.equal(canStartCompactBoxTreeAction(lock, false), true)
  })
})
