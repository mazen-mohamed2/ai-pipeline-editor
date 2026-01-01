# AI Pipeline Editor

A frontend application for visually building and executing simple AI pipelines using a node-based editor.

The application allows users to compose pipelines from predefined node types, connect them with valid rules, and simulate execution with visual feedback and logs.

---

## Features

### API-Driven Node Palette
- Node types are fetched from a backend API.
- Simulated network latency is handled gracefully.
- Loading and error states are displayed clearly.
- Supported node types:
  - Data Source
  - Transformer
  - Model
  - Sink

---

### Interactive Canvas
- Nodes can be added dynamically from the palette.
- Nodes are freely draggable and repositionable.
- Clear labels are shown for each node.
- Smooth drag-and-drop experience using React Flow.

---

### Node Connection Rules
- Nodes can only be connected **output → input**.
- Each node supports:
  - One input connection
  - One output connection
- Invalid connections are prevented:
  - Self-connections
  - Cycles in the pipeline graph
- Connections are rendered visually with directional arrows.

---

### Pipeline Execution Simulation
- Pipelines are executed using a topological traversal.
- Execution follows the valid order from source to sink.
- Each node execution is simulated using time delays.
- Visual feedback during execution:
  - Running nodes are highlighted
  - Completed nodes update their status
- Sample execution logs include:
  - Data processing
  - Transformation steps
  - Model inference
  - Final output persistence

---

### Execution Logs
- Real-time log panel shows pipeline progress.
- Logs include:
  - Informational messages
  - Success messages
  - Error messages
- Logs are timestamped and clearly styled.
- Logs can be cleared and pipelines can be re-run.

---

### Loading & Error Handling
- Loading spinner displayed while fetching node types.
- Graceful handling of API errors.
- User-friendly error messages.
- Execute button is disabled while a pipeline is running or empty.

---

### Responsive Layout & UX
- Sidebar and canvas layout adapts to screen size.
- Clear visual hierarchy between palette, canvas, and logs.
- Visual cues for interactions and execution state.

---

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- React Flow
- Tailwind CSS

### Testing
- Vitest
- React Testing Library
- Jest DOM matchers

### Backend (Reference Implementation)
- FastAPI
- Simulated latency
- Simple REST API for node definitions
- CORS enabled for local development

---

## Running the Project

### Prerequisites
- Node.js 18+
- npm

---

### Frontend

npm install  
npm run dev  

The frontend will be available at:  
http://localhost:3000

---

### Backend

cd backend  
pip install -r requirements.txt  
uvicorn app:app --reload --port 8000  

The backend API will be available at:  
http://localhost:8000/api/nodes

---

## Notes
- The execution logic is simulated for demonstration purposes.
- The backend is provided as a reference implementation for API behavior only.
- The project focuses on clarity, correctness, and maintainability.
