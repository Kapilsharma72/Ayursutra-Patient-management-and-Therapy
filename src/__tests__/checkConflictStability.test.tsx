// Feature: post-deployment-quality-fixes, Property 6: checkConflict referential stability
// Validates: Requirements H7.1, H7.3

/**
 * Property 6: checkConflict referential stability
 *
 * For any sequence of renders of AppProvider that do not change the `appointments`
 * array, the `checkConflict` function reference returned by `useApp()` SHALL be
 * referentially equal (`===`) across those renders.
 *
 * This validates that `checkConflict` is wrapped in `React.useCallback([appointments])`
 * so that unrelated state changes (e.g., a counter) do not produce a new function
 * reference.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as fc from 'fast-check'
import React, { useState } from 'react'
import { render, act } from '@testing-library/react'
import { AppProvider, useApp } from '../store/appStore'

// ── Test harness ──────────────────────────────────────────────────────────────

/**
 * A wrapper component that:
 * 1. Renders AppProvider
 * 2. Exposes a counter state that can be incremented to trigger re-renders
 *    WITHOUT touching appointments
 * 3. Captures the `checkConflict` reference on each render into a shared array
 */
interface HarnessProps {
  refs: Array<ReturnType<typeof useApp>['checkConflict']>
  triggerRef: React.MutableRefObject<(() => void) | null>
}

function InnerCapture({ refs }: { refs: HarnessProps['refs'] }) {
  const { checkConflict } = useApp()
  // Push the current reference on every render
  refs.push(checkConflict)
  return null
}

function TestHarness({ refs, triggerRef }: HarnessProps) {
  const [counter, setCounter] = useState(0)

  // Expose the trigger so tests can call it
  triggerRef.current = () => setCounter(c => c + 1)

  return (
    <AppProvider>
      {/* counter is rendered here to force re-render of the harness tree */}
      <span data-testid="counter">{counter}</span>
      <InnerCapture refs={refs} />
    </AppProvider>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Clear localStorage before each test so seed data is consistent */
beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
})

// ── Property test ─────────────────────────────────────────────────────────────

describe('Property 6: checkConflict referential stability', () => {
  it(
    'checkConflict reference is === across re-renders that do not change appointments',
    () => {
      fc.assert(
        fc.property(
          // Generate a number of extra re-renders (1–10) that don't touch appointments
          fc.integer({ min: 1, max: 10 }),
          (extraRenders) => {
            const refs: Array<ReturnType<typeof useApp>['checkConflict']> = []
            const triggerRef: React.MutableRefObject<(() => void) | null> = { current: null }

            const { unmount } = render(
              <TestHarness refs={refs} triggerRef={triggerRef} />
            )

            // Trigger `extraRenders` re-renders by incrementing the counter
            for (let i = 0; i < extraRenders; i++) {
              act(() => {
                triggerRef.current?.()
              })
            }

            unmount()

            // We should have captured at least 2 references (initial + re-renders)
            expect(refs.length).toBeGreaterThanOrEqual(2)

            // All captured references must be the same object (===)
            const firstRef = refs[0]
            for (let i = 1; i < refs.length; i++) {
              expect(refs[i]).toBe(firstRef)
            }
          }
        ),
        { numRuns: 50 }
      )
    }
  )

  it('checkConflict reference is stable after a single unrelated re-render', () => {
    const refs: Array<ReturnType<typeof useApp>['checkConflict']> = []
    const triggerRef: React.MutableRefObject<(() => void) | null> = { current: null }

    const { unmount } = render(
      <TestHarness refs={refs} triggerRef={triggerRef} />
    )

    act(() => {
      triggerRef.current?.()
    })

    unmount()

    expect(refs.length).toBeGreaterThanOrEqual(2)
    expect(refs[1]).toBe(refs[0])
  })
})
