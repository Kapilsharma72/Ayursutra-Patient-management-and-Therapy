import { describe, it, expect } from 'vitest'
import tailwindConfig from '../../tailwind.config.js'

// Feature: post-deployment-quality-fixes — Smoke check M2
// Requirements: M2.1, M2.2

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const colors = (tailwindConfig as any).theme.extend.colors as Record<string, Record<string, string>>

describe('tailwind.config.js color scale', () => {
  it('forest.800 equals #14532d', () => {
    expect(colors.forest['800']).toBe('#14532d')
  })

  it('brand.800 equals #14532d', () => {
    expect(colors.brand['800']).toBe('#14532d')
  })
})
