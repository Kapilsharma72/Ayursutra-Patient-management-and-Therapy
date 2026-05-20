// Feature: post-deployment-quality-fixes — Subscribe button behavior
// Validates: Requirements H6.2, H6.3, H6.5

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { AppProvider } from '../store/appStore'
import App from '../App'

function renderApp() {
  const router = createMemoryRouter([{ path: '/', element: <App /> }], {
    initialEntries: ['/'],
  })
  return render(
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  )
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
})

describe('Subscribe button — valid email', () => {
  it('shows "Subscribed ✓" and disables the input after a valid email is entered', () => {
    renderApp()

    const emailInput = screen.getByPlaceholderText('your@email.com') as HTMLInputElement
    const subscribeButton = screen.getByRole('button', { name: 'Subscribe' }) as HTMLButtonElement

    // Initially the button reads "Subscribe" and input is enabled
    expect(subscribeButton.textContent).toBe('Subscribe')
    expect(emailInput.disabled).toBe(false)

    // Type a valid email and click Subscribe
    fireEvent.change(emailInput, { target: { value: 'user@example.com' } })
    fireEvent.click(subscribeButton)

    // Button label should change to "Subscribed ✓"
    const subscribedButton = screen.getByRole('button', { name: /Subscribed/i }) as HTMLButtonElement
    expect(subscribedButton.textContent).toBe('Subscribed ✓')

    // Input should be disabled after subscription
    expect(emailInput.disabled).toBe(true)
  })
})

describe('Subscribe button — empty email', () => {
  it('keeps button label as "Subscribe" and does not disable input when email is empty', () => {
    renderApp()

    const emailInput = screen.getByPlaceholderText('your@email.com') as HTMLInputElement
    const subscribeButton = screen.getByRole('button', { name: 'Subscribe' }) as HTMLButtonElement

    // Click Subscribe without entering any email
    fireEvent.click(subscribeButton)

    // Button label must remain "Subscribe" (subscribed stays false)
    expect(subscribeButton.textContent).toBe('Subscribe')

    // Input must remain enabled
    expect(emailInput.disabled).toBe(false)
  })
})
