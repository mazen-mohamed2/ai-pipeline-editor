import { useCallback, useEffect, useState } from 'react'
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  Connection,
  Edge,
  Node,
  useNodesState,
  useEdgesState,
  MarkerType
} from 'reactflow'

import { fetchNodeTypes } from './services/api'
import { NodeType, ExecutionLog } from './types'
import LoadingSpinner from './components/LoadingSpinner'
import LogPanel from './components/LogPanel'

function topologicalSort(nodes: Node[], edges: Edge[]): Node[] | null {
  const graph = new Map<string, string[]>()
  const indegree = new Map<string, number>()

  nodes.forEach(n => {
    graph.set(n.id, [])
    indegree.set(n.id, 0)
  })

  edges.forEach(e => {
    graph.get(e.source)?.push(e.target)
    indegree.set(e.target, (indegree.get(e.target) || 0) + 1)
  })

  const queue = [...indegree.entries()]
    .filter(([, d]) => d === 0)
    .map(([id]) => id)

  const result: Node[] = []

  while (queue.length) {
    const id = queue.shift()!
    const node = nodes.find(n => n.id === id)
    if (node) result.push(node)

    graph.get(id)?.forEach(nei => {
      indegree.set(nei, (indegree.get(nei) || 0) - 1)
      if (indegree.get(nei) === 0) queue.push(nei)
    })
  }

  if (result.length !== nodes.length) {
    return null
  }

  return result
}

function detectCycle(edges: Edge[], sourceId: string, targetId: string): boolean {
  const tempEdges = [...edges, { id: 'temp', source: sourceId, target: targetId }]
  const graph = new Map<string, string[]>()
  const allNodes = new Set<string>()

  tempEdges.forEach(e => {
    allNodes.add(e.source)
    allNodes.add(e.target)
    if (!graph.has(e.source)) {
      graph.set(e.source, [])
    }
    graph.get(e.source)?.push(e.target)
  })

  const visited = new Set<string>()
  const recursionStack = new Set<string>()

  function hasCycleDFS(node: string): boolean {
    visited.add(node)
    recursionStack.add(node)

    const neighbors = graph.get(node) || []
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (hasCycleDFS(neighbor)) return true
      } else if (recursionStack.has(neighbor)) {
        return true
      }
    }

    recursionStack.delete(node)
    return false
  }

  for (const node of allNodes) {
    if (!visited.has(node)) {
      if (hasCycleDFS(node)) return true
    }
  }

  return false
}

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  const [types, setTypes] = useState<NodeType[]>([])
  const [logs, setLogs] = useState<ExecutionLog[]>([])
  const [running, setRunning] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    
    fetchNodeTypes()
      .then(data => {
        setTypes(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message || 'Failed to load node types')
        setLoading(false)
      })
  }, [])

  const onConnect = useCallback(
    (params: Edge | Connection) => {
      if (params.source === params.target) {
        const logEntry: ExecutionLog = {
          id: crypto.randomUUID(),
          message: '❌ Cannot connect a node to itself',
          timestamp: new Date(),
          type: 'error'
        }
        setLogs(prev => [...prev, logEntry])
        return
      }

      if (detectCycle(edges, params.source!, params.target!)) {
        const logEntry: ExecutionLog = {
          id: crypto.randomUUID(),
          message: '❌ Connection would create a cycle',
          timestamp: new Date(),
          type: 'error'
        }
        setLogs(prev => [...prev, logEntry])
        return
      }

      const targetHasInput = edges.some(e => e.target === params.target)
      if (targetHasInput) {
        const logEntry: ExecutionLog = {
          id: crypto.randomUUID(),
          message: '❌ Each node can only have one input connection',
          timestamp: new Date(),
          type: 'error'
        }
        setLogs(prev => [...prev, logEntry])
        return
      }

      const sourceHasOutput = edges.some(e => e.source === params.source)
      if (sourceHasOutput) {
        const logEntry: ExecutionLog = {
          id: crypto.randomUUID(),
          message: '❌ Each node can only have one output connection',
          timestamp: new Date(),
          type: 'error'
        }
        setLogs(prev => [...prev, logEntry])
        return
      }

      setEdges(eds => addEdge({
        ...params,
        markerEnd: { type: MarkerType.ArrowClosed }
      }, eds))
    },
    [edges, setEdges]
  )

  const execute = async () => {
    if (!nodes.length) {
      const logEntry: ExecutionLog = {
        id: crypto.randomUUID(),
        message: '❌ Pipeline is empty. Add some nodes first.',
        timestamp: new Date(),
        type: 'error'
      }
      setLogs([logEntry])
      return
    }

    const ordered = topologicalSort(nodes, edges)
    
    if (!ordered) {
      const logEntry: ExecutionLog = {
        id: crypto.randomUUID(),
        message: '❌ Pipeline contains cycles. Please fix the connections.',
        timestamp: new Date(),
        type: 'error'
      }
      setLogs([logEntry])
      return
    }

    setRunning(true)
    setLogs([])

    const startLog: ExecutionLog = {
      id: crypto.randomUUID(),
      message: '🚀 Starting pipeline execution...',
      timestamp: new Date(),
      type: 'info'
    }
    setLogs([startLog])

    for (const node of ordered) {
      setNodes(nds =>
        nds.map(n =>
          n.id === node.id
            ? {
                ...n,
                data: { ...n.data, status: 'running' },
                style: { ...n.style, backgroundColor: '#dbeafe', border: '2px solid #3b82f6' }
              }
            : n
        )
      )

      const executingLog: ExecutionLog = {
        id: crypto.randomUUID(),
        message: `⚙️ Executing "${node.data.label}"...`,
        timestamp: new Date(),
        type: 'info'
      }
      setLogs(l => [...l, executingLog])

      await new Promise(r => setTimeout(r, 800))

      const messages = {
        'Data Source': 'Loaded 1,250 records from database',
        'Transformer': 'Applied feature scaling and normalization',
        'Model': 'Generated predictions with 94.2% confidence',
        'Sink': 'Saved 1,250 results to output destination'
      }

      const completedLog: ExecutionLog = {
        id: crypto.randomUUID(),
        message: `✅ "${node.data.label}": ${messages[node.data.label as keyof typeof messages] || 'Processed successfully'}`,
        timestamp: new Date(),
        type: 'success'
      }
      setLogs(l => [...l, completedLog])

      setNodes(nds =>
        nds.map(n =>
          n.id === node.id
            ? {
                ...n,
                data: { ...n.data, status: 'completed' },
                style: { ...n.style, backgroundColor: '#d1fae5', border: '2px solid #10b981' }
              }
            : n
        )
      )
    }

    const finishLog: ExecutionLog = {
      id: crypto.randomUUID(),
      message: `🎉 Pipeline finished successfully! Processed ${ordered.length} nodes.`,
      timestamp: new Date(),
      type: 'success'
    }
    setLogs(l => [...l, finishLog])
    setRunning(false)

    setTimeout(() => {
      setNodes(nds =>
        nds.map(n => ({
          ...n,
          data: { ...n.data, status: 'idle' },
          style: {}
        }))
      )
    }, 2000)
  }

  const clearLogs = () => {
    setLogs([])
  }

  return (
    <div className="h-screen flex bg-gray-100">
      <aside className="w-80 bg-white border-r p-4 flex flex-col overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Node Palette</h3>
          {logs.length > 0 && (
            <button
              onClick={clearLogs}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Clear Logs
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-semibold mb-2">⚠️ Error Loading Nodes</p>
            <p className="text-xs text-red-700">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-3 text-xs text-red-600 hover:text-red-800 underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 mb-6">
              {types.map(t => (
                <button
                  key={t.id}
                  onClick={() =>
                    setNodes(n => [
                      ...n,
                      {
                        id: crypto.randomUUID(),
                        position: { 
                          x: Math.random() * 250 + 50, 
                          y: Math.random() * 250 + 50 
                        },
                        data: { label: t.name, status: 'idle' },
                        style: {
                          padding: '10px 20px',
                          borderRadius: '8px',
                          border: '2px solid #e5e7eb',
                          backgroundColor: 'white',
                          fontSize: '14px',
                          fontWeight: '500'
                        }
                      }
                    ])
                  }
                  className="px-4 py-2 rounded-lg border-2 text-sm font-medium
                             bg-gradient-to-r from-blue-50 to-indigo-50
                             hover:from-blue-100 hover:to-indigo-100
                             text-gray-700 border-blue-300
                             transition-all duration-200
                             shadow-sm hover:shadow"
                >
                  + {t.name}
                </button>
              ))}
            </div>

            <div className="border-t pt-4 mb-4">
              <p className="text-xs text-gray-600 mb-2">
                <strong>Tips:</strong>
              </p>
              <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
                <li>Drag nodes from here to the canvas</li>
                <li>Connect nodes: one input, one output each</li>
                <li>No cycles or self-connections allowed</li>
              </ul>
            </div>

            <button
              disabled={running || nodes.length === 0}
              onClick={execute}
              className="w-full rounded-lg
                         bg-gradient-to-r from-blue-600 to-indigo-600
                         hover:from-blue-700 hover:to-indigo-700
                         text-white font-semibold py-3
                         disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-200
                         shadow-md hover:shadow-lg"
            >
              {running ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Running...
                </span>
              ) : (
                `▶️ Execute Pipeline (${nodes.length} nodes)`
              )}
            </button>

            <LogPanel logs={logs} />
          </>
        )}
      </aside>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        className="bg-gray-50"
      >
        <Background color="#e5e7eb" gap={16} />
        <Controls />
      </ReactFlow>
    </div>
  )
}