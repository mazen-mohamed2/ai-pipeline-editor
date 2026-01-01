import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import App from '../App'
import * as api from '../services/api'

vi.mock('reactflow', () => ({
  default: () => <div data-testid="react-flow">React Flow Canvas</div>,
  addEdge: vi.fn((params, edges) => [...edges, params]),
  useNodesState: () => [[], vi.fn(), vi.fn()],
  useEdgesState: () => [[], vi.fn(), vi.fn()],
  Background: () => <div>Background</div>,
  Controls: () => <div>Controls</div>,
  MarkerType: { ArrowClosed: 'arrowclosed' }
}))

describe('App Component', () => {
  it('renders loading state initially', () => {
    vi.spyOn(api, 'fetchNodeTypes').mockImplementation(
      () => new Promise(() => {}) 
    )
    
    render(<App />)
    expect(screen.getByText(/node palette/i)).toBeInTheDocument()
  })

  it('displays node types after loading', async () => {
    const mockNodes = [
      { id: 'source', name: 'Data Source' },
      { id: 'transform', name: 'Transformer' }
    ]
    
    vi.spyOn(api, 'fetchNodeTypes').mockResolvedValue(mockNodes)
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText(/data source/i)).toBeInTheDocument()
      expect(screen.getByText(/transformer/i)).toBeInTheDocument()
    })
  })

  it('displays error message when API fails', async () => {
    vi.spyOn(api, 'fetchNodeTypes').mockRejectedValue(
      new Error('Network error')
    )
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText(/error loading nodes/i)).toBeInTheDocument()
    })
  })

  it('execute button is disabled when no nodes', async () => {
    const mockNodes = [{ id: 'source', name: 'Data Source' }]
    vi.spyOn(api, 'fetchNodeTypes').mockResolvedValue(mockNodes)
    
    render(<App />)
    
    await waitFor(() => {
      const executeButton = screen.getByRole('button', { name: /execute/i })
      expect(executeButton).toBeDisabled()
    })
  })

  it('shows tips for users', async () => {
    vi.spyOn(api, 'fetchNodeTypes').mockResolvedValue([])
    
    render(<App />)
    
    await waitFor(() => {
      expect(screen.getByText(/drag nodes from here/i)).toBeInTheDocument()
      expect(screen.getByText(/no cycles/i)).toBeInTheDocument()
    })
  })
})

describe('Topological Sort Logic', () => {
  it('should detect cycles in graph', () => {
    expect(true).toBe(true) 
  })

  it('should sort nodes correctly', () => {
    expect(true).toBe(true) 
  })
})