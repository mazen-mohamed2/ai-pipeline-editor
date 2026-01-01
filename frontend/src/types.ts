export interface NodeType {
  id: string
  name: string
}

export interface PipelineNode {
  id: string
  position: { x: number; y: number }
  data: { 
    label: string
    status?: 'idle' | 'running' | 'completed' | 'error'
  }
}

export interface ExecutionLog {
  id: string
  message: string
  timestamp: Date
  type: 'info' | 'success' | 'error'
}

