import { NodeType } from '../types'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function fetchNodeTypes(): Promise<NodeType[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/nodes`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`)
    }

    const data = await res.json()
    return data
  } catch (error) {
    console.error('Failed to fetch node types:', error)
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error('Cannot connect to server. Please ensure the backend is running.')
    }
    
    throw new Error('Failed to load node types. Please try again.')
  }
}