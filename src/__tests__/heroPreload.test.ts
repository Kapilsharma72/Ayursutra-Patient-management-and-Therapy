import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Feature: post-deployment-quality-fixes — Smoke check M7
// Requirements: M7.1

describe('index.html hero image preload', () => {
  it('contains a <link rel="preload" as="image"> element', () => {
    const htmlPath = resolve(__dirname, '../../index.html')
    const html = readFileSync(htmlPath, 'utf-8')

    expect(html).toContain('<link rel="preload" as="image"')
  })
})
