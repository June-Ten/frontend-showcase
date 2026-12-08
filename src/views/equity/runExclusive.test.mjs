import assert from 'node:assert/strict'
import { createExclusiveRunner } from './runExclusive.ts'
import { test } from 'node:test'

test('overlapping tasks run one after another, not concurrently', async () => {
  const runExclusive = createExclusiveRunner()
  const log = []
  let inFlight = 0
  let maxInFlight = 0

  const start = (label) =>
    runExclusive(async () => {
      inFlight += 1
      maxInFlight = Math.max(maxInFlight, inFlight)
      log.push(`start:${label}`)
      await new Promise((resolve) => setTimeout(resolve, 20))
      inFlight -= 1
      log.push(`end:${label}`)
    })

  await Promise.all([start('a'), start('b'), start('c')])

  assert.equal(maxInFlight, 1)
  assert.deepEqual(log, ['start:a', 'end:a', 'start:b', 'end:b', 'start:c', 'end:c'])
})

test('a later task still runs after an earlier task rejects', async () => {
  const runExclusive = createExclusiveRunner()
  const log = []

  const failed = runExclusive(async () => {
    log.push('fail')
    throw new Error('boom')
  })
  const next = runExclusive(async () => {
    log.push('next')
  })

  await assert.rejects(failed, /boom/)
  await next
  assert.deepEqual(log, ['fail', 'next'])
})
