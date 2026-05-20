import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

// Feature: post-deployment-quality-fixes — Smoke check H1
// Requirements: H1.1

describe('public/service-worker.js', () => {
  it('does not exist (manual service worker has been deleted)', () => {
    // The manual service-worker.js must be absent; VitePWA's sw.js is the sole service worker.
    const swPath = resolve(__dirname, '../../public/service-worker.js')
    expect(existsSync(swPath)).toBe(false)
  })
})
