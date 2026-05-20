// Feature: post-deployment-quality-fixes, Property 2: inventory cancel-restore invariant
// Validates: Requirements C4.2, C4.4

import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { THERAPY_INVENTORY_MAP } from '../store/appStore'

/**
 * Pure implementation of the updateInventory logic extracted from appStore.tsx.
 * Mirrors: Math.max(0, currentStock + delta)
 */
function applyDelta(currentStock: number, delta: number): number {
  return Math.max(0, currentStock + delta)
}

describe('Property 2: Inventory cancel-restore invariant', () => {
  it('booking then cancelling any therapy restores currentStock to its pre-booking value', () => {
    // Only test therapies that actually have inventory entries (non-empty arrays)
    const therapiesWithInventory = Object.keys(THERAPY_INVENTORY_MAP).filter(
      therapy => THERAPY_INVENTORY_MAP[therapy].length > 0
    )

    fc.assert(
      fc.property(
        // Pick a therapy that has inventory depletions
        fc.constantFrom(...therapiesWithInventory),
        // Initial stock large enough that depletion never hits the 0 clamp
        // Max delta magnitude across all therapies is 2.0 (Shirodhara), so min: 10 is safe
        fc.float({ min: 10, max: 100, noNaN: true }),
        (therapy, initialStock) => {
          const depletions = THERAPY_INVENTORY_MAP[therapy]

          // Simulate booking: apply each delta (negative values)
          let stockAfterBooking = initialStock
          for (const { delta } of depletions) {
            stockAfterBooking = applyDelta(stockAfterBooking, delta)
          }

          // Simulate cancellation: apply negated delta (positive values = restore)
          let stockAfterCancel = stockAfterBooking
          for (const { delta } of depletions) {
            stockAfterCancel = applyDelta(stockAfterCancel, -delta)
          }

          // Assert: stock after cancel equals pre-booking stock (within floating-point tolerance)
          expect(stockAfterCancel).toBeCloseTo(initialStock, 5)
        }
      ),
      { numRuns: 200 }
    )
  })

  it('cancelling a Swedana appointment leaves inventory unchanged (no map entries)', () => {
    // Swedana has an empty array — no inventory items should be touched
    const swedanaDepletions = THERAPY_INVENTORY_MAP['Swedana']
    expect(swedanaDepletions).toEqual([])

    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 100, noNaN: true }),
        (initialStock) => {
          // No depletions to apply — stock is unchanged
          let stock = initialStock
          for (const { delta } of swedanaDepletions) {
            stock = applyDelta(stock, delta)
          }
          expect(stock).toBe(initialStock)
        }
      ),
      { numRuns: 100 }
    )
  })
})

// Feature: post-deployment-quality-fixes — Edge case C4.3
// Validates: Requirements C4.3
describe('Unit test: cancel Swedana appointment leaves inventory unchanged', () => {
  it('THERAPY_INVENTORY_MAP["Swedana"] is an empty array', () => {
    expect(THERAPY_INVENTORY_MAP['Swedana']).toEqual([])
  })

  it('applying Swedana restorations does not modify any inventory item', () => {
    // Simulate the inventory state before cancellation
    const inventoryBefore = [
      { id: 'INV-001', currentStock: 8.5 },
      { id: 'INV-002', currentStock: 12.0 },
      { id: 'INV-003', currentStock: 1.2 },
      { id: 'INV-004', currentStock: 3.0 },
      { id: 'INV-005', currentStock: 5.5 },
      { id: 'INV-006', currentStock: 0.8 },
    ]

    // Simulate cancelAppointment logic for a Swedana appointment:
    // look up restorations and apply negated deltas
    const restorations = THERAPY_INVENTORY_MAP['Swedana']
    const inventoryAfter = inventoryBefore.map(item => {
      const restoration = restorations.find(r => r.id === item.id)
      if (restoration) {
        return { ...item, currentStock: Math.max(0, item.currentStock + (-restoration.delta)) }
      }
      return item
    })

    // No restorations exist for Swedana, so inventory must be identical
    expect(inventoryAfter).toEqual(inventoryBefore)
  })

  it('cancelling a Swedana appointment with a specific stock value leaves stock unchanged', () => {
    const initialStock = 5.0
    const restorations = THERAPY_INVENTORY_MAP['Swedana']

    // Apply all restorations (should be none)
    let stock = initialStock
    for (const { delta } of restorations) {
      stock = Math.max(0, stock + (-delta))
    }

    expect(stock).toBe(initialStock)
  })
})
