import { useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { create } from 'zustand'
import { useFlowStore } from '../store/useFlowStore'

type User = {
  id: string
  name: string
  color: string
  cursor: { x: number; y: number }
}

type CollabState = {
  socket: Socket | null
  users: User[]
  currentUserId: string | null
  isConnected: boolean
  setSocket: (socket: Socket | null) => void
  setUsers: (users: User[]) => void
  setCurrentUserId: (id: string) => void
  setIsConnected: (isConnected: boolean) => void
  addUser: (user: User) => void
  removeUser: (userId: string) => void
  updateUserCursor: (userId: string, cursor: { x: number; y: number }) => void
}

export const useCollabStore = create<CollabState>((set) => ({
  socket: null,
  users: [],
  currentUserId: null,
  isConnected: false,
  
  setSocket: (socket) => set({ socket }),
  setUsers: (users) => set({ users }),
  setCurrentUserId: (id) => set({ currentUserId: id }),
  setIsConnected: (isConnected) => set({ isConnected }),
  
  addUser: (user) => set((state) => {
    // Check if user already exists
    if (state.users.find(u => u.id === user.id)) {
      console.log('User already exists, skipping:', user.id)
      return state
    }
    console.log('Adding new user:', user.id, 'Total users:', state.users.length + 1)
    return { users: [...state.users, user] }
  }),
  
  removeUser: (userId) => set((state) => {
    console.log('Removing user:', userId, 'Remaining:', state.users.length - 1)
    return { users: state.users.filter(u => u.id !== userId) }
  }),
  
  updateUserCursor: (userId, cursor) => set((state) => {
    const userFound = state.users.find(u => u.id === userId)
    if (!userFound) {
      console.warn('Tried to update cursor for non-existent user:', userId.substring(0, 6))
      return state
    }
    // Log occasionally to avoid spam
    if (Math.random() < 0.02) {
      console.log('Updating cursor for:', userFound.name, 'to', cursor)
    }
    return {
      users: state.users.map(u => 
        u.id === userId ? { ...u, cursor } : u
      )
    }
  })
}))

export const useCollaboration = () => {
  const { 
    socket, 
    setSocket, 
    setUsers, 
    setCurrentUserId, 
    setIsConnected,
    addUser,
    removeUser,
    updateUserCursor
  } = useCollabStore()
  
  const { setNodes, setEdges } = useFlowStore()
  const isInitialized = useRef(false)

  const connect = useCallback(() => {
    if (isInitialized.current || socket) return

    const newSocket = io('http://192.168.1.41:8001')
    setSocket(newSocket)
    isInitialized.current = true

    newSocket.on('connect', () => {
      console.log('Connected to server')
      setIsConnected(true)
    })

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server')
      setIsConnected(false)
    })

    newSocket.on('init', ({ userId, users, flowState }) => {
      console.log('Init received. My ID:', userId, 'All users:', users.map((u: User) => u.name))
      setCurrentUserId(userId)
      setUsers(users)
      if (flowState.nodes.length > 0) {
        setNodes(flowState.nodes)
        setEdges(flowState.edges)
      }
    })

    newSocket.on('user-joined', (user) => {
      console.log('User joined:', user.name, user.id)
      addUser(user)
    })

    newSocket.on('user-left', (userId) => {
      console.log('User left:', userId)
      removeUser(userId)
    })

    newSocket.on('cursor-update', ({ userId, cursor }) => {
      // Log occasionally to avoid spam
      if (Math.random() < 0.02) {
        console.log('Received cursor update:', userId.substring(0, 6), cursor)
      }
      updateUserCursor(userId, cursor)
    })

    newSocket.on('nodes-update', (data) => {
      // Handle both old format (array) and new format (object with nodes)
      const nodes = Array.isArray(data) ? data : data.nodes
      setNodes(nodes)
    })

    newSocket.on('edges-update', (data) => {
      // Handle both old format (array) and new format (object with edges)
      const edges = Array.isArray(data) ? data : data.edges
      setEdges(edges)
    })

    return () => {
      newSocket.close()
      isInitialized.current = false
    }
  }, [socket, setSocket, setUsers, setCurrentUserId, setIsConnected, setNodes, setEdges, addUser, removeUser, updateUserCursor])

  const emitCursorMove = useCallback((x: number, y: number) => {
    if (socket?.connected) {
      socket.emit('cursor-move', { x, y })
    }
  }, [socket])

  const emitNodesChange = useCallback((nodes: any[]) => {
    if (socket?.connected) {
      socket.emit('nodes-change', nodes)
    }
  }, [socket])

  const emitEdgesChange = useCallback((edges: any[]) => {
    if (socket?.connected) {
      socket.emit('edges-change', edges)
    }
  }, [socket])

  return {
    connect,
    emitCursorMove,
    emitNodesChange,
    emitEdgesChange
  }
}

