import { useCallback, useEffect, useRef, useState } from 'react'
import ReactFlow, {
  Background,
  Connection,
  addEdge,
  Node,
  ReactFlowProvider,
  NodeChange,
  useReactFlow,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { MousePointer2 } from 'lucide-react'

import { useFlowStore } from '../store/useFlowStore'
import { useCollaboration } from '../hooks/useCollaboration'
import { useCollabStore } from '../hooks/useCollaboration'
import EntryNode from './nodes/EntryNode'
import MessageNode from './nodes/MessageNode'
import ActionNode from './nodes/ActionNode'
import NodeConfigModal from './NodeConfigModal'

const nodeTypes = {
  entry: EntryNode,
  message: MessageNode,
  action: ActionNode,
}

// Component to render cursors in Flow coordinate system
function FlowCursors() {
  const { users, currentUserId } = useCollabStore()
  const { flowToScreenPosition } = useReactFlow()
  
  const otherUsers = users.filter(user => user.id !== currentUserId)
  
  return (
    <>
      {otherUsers
        .filter(user => user.cursor.x !== 0 || user.cursor.y !== 0)
        .map((user) => {
          // Convert flow coordinates back to screen coordinates for display
          const screenPos = flowToScreenPosition({ x: user.cursor.x, y: user.cursor.y })
          
          return (
            <div
              key={user.id}
              className="fixed pointer-events-none z-50 transition-all duration-100 ease-out"
              style={{
                left: `${screenPos.x}px`,
                top: `${screenPos.y}px`,
                transform: 'translate(-2px, -2px)',
                willChange: 'transform'
              }}
            >
              <MousePointer2 
                className="w-6 h-6 drop-shadow-lg" 
                style={{ color: user.color }}
                fill={user.color}
              />
              <div 
                className="mt-1 px-2 py-1 rounded text-xs font-medium text-white whitespace-nowrap shadow-lg"
                style={{ backgroundColor: user.color }}
              >
                {user.name}
              </div>
            </div>
          )
        })}
    </>
  )
}

function FlowEditorInner() {
  const { 
    nodes, 
    edges, 
    onNodesChange, 
    onEdgesChange,
    setEdges,
    setSelectedNode,
    setIsDragging,
  } = useFlowStore()

  const { emitCursorMove, emitNodesChange, emitEdgesChange } = useCollaboration()
  const { screenToFlowPosition } = useReactFlow()
  const rafId = useRef<number>()
  const lastEmitTime = useRef<number>(0)

  const onConnect = useCallback(
    (connection: Connection) => {
      const newEdges = addEdge(
        { 
          ...connection, 
          animated: true,
          style: { stroke: '#60a5fa', strokeWidth: 2 }
        }, 
        edges
      )
      setEdges(newEdges)
      emitEdgesChange(newEdges)
    },
    [edges, setEdges, emitEdgesChange]
  )

  const handleNodesChange = useCallback(
    (changes: NodeChange[]) => {
      // Check if user is starting to drag
      const isDraggingStart = changes.some(
        change => change.type === 'position' && (change as any).dragging === true
      )
      
      // Check if user stopped dragging
      const isDraggingEnd = changes.some(
        change => change.type === 'position' && (change as any).dragging === false
      )

      if (isDraggingStart) {
        setIsDragging(true)
      } else if (isDraggingEnd) {
        setIsDragging(false)
      }

      onNodesChange(changes)

      // Only emit changes after dragging is complete
      if (isDraggingEnd) {
        const now = Date.now()
        if (now - lastEmitTime.current > 100) {
          lastEmitTime.current = now
          // Small delay to ensure state is updated
          setTimeout(() => {
            emitNodesChange(useFlowStore.getState().nodes)
          }, 50)
        }
      }
    },
    [onNodesChange, setIsDragging, emitNodesChange]
  )

  // Remove auto-open modal on click - now only via ... menu
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      // Just select the node, don't open modal
      setSelectedNode(node)
    },
    [setSelectedNode]
  )

  const handleMouseMove = useCallback(
    (event: React.MouseEvent) => {
      // Save values before RAF (React reuses events)
      const clientX = event.clientX
      const clientY = event.clientY
      
      // Cancel previous RAF if exists
      if (rafId.current) {
        cancelAnimationFrame(rafId.current)
      }

      // Throttle cursor updates with RAF
      rafId.current = requestAnimationFrame(() => {
        // Convert screen coordinates to React Flow coordinates (accounts for zoom/pan)
        const flowPosition = screenToFlowPosition({ x: clientX, y: clientY })
        
        // Debug: log occasionally
        if (Math.random() < 0.01) { // Log 1% of movements to avoid spam
          console.log('Emitting cursor position (flow coords):', flowPosition, 'screen:', { clientX, clientY })
        }
        
        emitCursorMove(flowPosition.x, flowPosition.y)
      })
    },
    [emitCursorMove, screenToFlowPosition]
  )

  // Sync edges changes with other users
  useEffect(() => {
    return () => {
      if (rafId.current) {
        cancelAnimationFrame(rafId.current)
      }
    }
  }, [])

  const [edgeMenu, setEdgeMenu] = useState<{ 
    show: boolean; 
    x: number; 
    y: number; 
    edgeId: string 
  } | null>(null);

  const onEdgeContextMenu = useCallback(
    (event: React.MouseEvent, edge: any) => {
      event.preventDefault();
      setEdgeMenu({
        show: true,
        x: event.clientX,
        y: event.clientY,
        edgeId: edge.id
      });
    },
    []
  );

  const deleteEdge = useCallback(
    (edgeId: string) => {
      setEdges(edges.filter(e => e.id !== edgeId));
      emitEdgesChange(edges.filter(e => e.id !== edgeId));
      setEdgeMenu(null);
    },
    [edges, setEdges, emitEdgesChange]
  );

  // Close edge menu on click outside
  useEffect(() => {
    const handleClick = () => setEdgeMenu(null);
    if (edgeMenu?.show) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [edgeMenu]);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow') as 'entry' | 'message' | 'action';
      
      if (!type) return;

      // Get position in flow coordinates
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const labels = {
        entry: 'Точка входа',
        message: 'Сообщение',
        action: 'Действие',
      };

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: {
          label: labels[type],
          type,
          message: type === 'entry' ? 'Здравствуйте!' : type === 'message' ? 'Новое сообщение' : undefined,
          intents: type === 'entry' || type === 'message' ? [] : undefined,
          actionType: type === 'action' ? 'hangup' : undefined,
        },
      };

      useFlowStore.getState().addNode(newNode);
    },
    [screenToFlowPosition]
  );

  return (
    <div 
      className="w-full h-full" 
      onMouseMove={handleMouseMove}
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onEdgeContextMenu={onEdgeContextMenu}
        nodeTypes={nodeTypes}
        fitView
        className="bg-slate-800"
        deleteKeyCode="Delete"
        minZoom={0.1}
        maxZoom={2}
        translateExtent={[[-1000, -1000], [3000, 3000]]}
        nodeExtent={[[-1000, -1000], [3000, 3000]]}
      >
        <Background color="#475569" gap={16} />
      </ReactFlow>
      <FlowCursors />
      <NodeConfigModal />
      
      {/* Edge context menu */}
      {edgeMenu?.show && (
        <div
          className="fixed bg-slate-900 border border-slate-700 rounded shadow-lg py-1 z-[100]"
          style={{ left: edgeMenu.x, top: edgeMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => deleteEdge(edgeMenu.edgeId)}
            className="w-full px-4 py-2 text-sm hover:bg-red-600 flex items-center gap-2 text-left text-red-400"
          >
            <span>Удалить стрелку</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default function FlowEditor() {
  return (
    <ReactFlowProvider>
      <FlowEditorInner />
    </ReactFlowProvider>
  )
}

