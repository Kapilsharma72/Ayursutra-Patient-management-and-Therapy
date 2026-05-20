import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Feature: post-deployment-quality-fixes — Smoke check C2
// Requirements: C2.1

describe('index.html apple-touch-icon', () => {
  it('has href="/icon.svg"', () => {
    const htmlPath = resolve(__dirname, '../../index.html')
    const html = readFileSync(htmlPath, 'utf-8')

    // Assert the apple-touch-icon link points to /icon.svg
    expect(html).toContain('rel="apple-touch-icon"')
    expect(html).toMatch(/<link\s[^>]*rel="apple-touch-icon"[^>]*href="\/icon\.svg"[^>]*>/)
  })
})
