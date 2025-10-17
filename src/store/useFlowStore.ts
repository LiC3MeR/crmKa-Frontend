import { create } from 'zustand'
import { Node, Edge, NodeChange, EdgeChange, applyNodeChanges, applyEdgeChanges } from 'reactflow'

export type IntentConfig = {
  name: string
  keywords: string[]  // Массив ключевых слов
  targetNodeId?: string
}

export type NodeData = {
  label: string
  type: 'entry' | 'message' | 'intent' | 'action'
  audioUrl?: string
  message?: string
  intents?: IntentConfig[]
  actionType?: string
  isActive?: boolean  // Блок активен/отключен
}

type FlowState = {
  nodes: Node<NodeData>[]
  edges: Edge[]
  selectedNode: Node<NodeData> | null
  isModalOpen: boolean
  isDragging: boolean
  onNodesChange: (changes: NodeChange[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  setNodes: (nodes: Node<NodeData>[]) => void
  setEdges: (edges: Edge[]) => void
  addNode: (node: Node<NodeData>) => void
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void
  setSelectedNode: (node: Node<NodeData> | null) => void
  setIsModalOpen: (isOpen: boolean) => void
  setIsDragging: (isDragging: boolean) => void
  deleteNode: (nodeId: string) => void
}

export const useFlowStore = create<FlowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNode: null,
  isModalOpen: false,
  isDragging: false,

  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes)
    })
  },

  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges)
    })
  },

  setNodes: (nodes) => {
    // Don't update nodes if user is currently dragging
    if (!get().isDragging) {
      set({ nodes })
    }
  },
  
  setEdges: (edges) => set({ edges }),

  addNode: (node) => {
    set({ nodes: [...get().nodes, node] })
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...data } }
          : node
      )
    })
  },

  setSelectedNode: (node) => set({ selectedNode: node }),
  
  setIsModalOpen: (isOpen) => set({ isModalOpen: isOpen }),
  
  setIsDragging: (isDragging) => set({ isDragging }),

  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter(node => node.id !== nodeId),
      edges: get().edges.filter(edge => edge.source !== nodeId && edge.target !== nodeId)
    })
  }
}))

