import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../App'

vi.mock('../scene/GameCanvas', () => ({
  GameCanvas: () => <div data-testid="game-canvas" aria-hidden="true" />,
}))

describe('App', () => {
  it('renders the Bee Flyer shell', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: 'Bee Flyer' })).toBeInTheDocument()
    expect(screen.getByLabelText('Bee Flyer game stage')).toBeInTheDocument()
  })
})
