import { ExecutionLog } from '../types'

interface LogPanelProps {
  logs: ExecutionLog[]
}

export default function LogPanel({ logs }: LogPanelProps) {
  if (logs.length === 0) {
    return (
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Execution Logs</h4>
        <p className="text-sm text-gray-500 italic">No logs yet. Execute the pipeline to see results.</p>
      </div>
    )
  }

  return (
    <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <h4 className="text-sm font-semibold text-gray-700 mb-3">Execution Logs</h4>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {logs.map((log) => (
          <div
            key={log.id}
            className={`text-sm p-2 rounded ${
              log.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : log.type === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}
          >
            <span className="font-mono text-xs text-gray-500 mr-2">
              {log.timestamp.toLocaleTimeString()}
            </span>
            {log.message}
          </div>
        ))}
      </div>
    </div>
  )
}