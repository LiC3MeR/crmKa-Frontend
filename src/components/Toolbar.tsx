import { Phone, MessageSquare, Zap, Users } from 'lucide-react'
import { useFlowStore } from '../store/useFlowStore'
import { useCollabStore } from '../hooks/useCollaboration'
import { Node } from 'reactflow'
import { NodeData } from '../store/useFlowStore'

export default function Toolbar() {
  const { addNode } = useFlowStore()
  const { users, currentUserId, isConnected } = useCollabStore()

  const createNode = (type: 'entry' | 'message' | 'action', position?: { x: number; y: number }) => {
    const nodePosition = position || {
      x: Math.random() * 400 + 100,
      y: Math.random() * 300 + 100,
    }

    const labels = {
      entry: 'Точка входа',
      message: 'Сообщение',
      action: 'Действие',
    }

    const newNode: Node<NodeData> = {
      id: `${type}-${Date.now()}`,
      type,
      position: nodePosition,
      data: {
        label: labels[type],
        type,
        message: type === 'entry' ? 'Здравствуйте!' : type === 'message' ? 'Новое сообщение' : undefined,
        intents: type === 'entry' || type === 'message' ? [] : undefined,
        actionType: type === 'action' ? 'hangup' : undefined,
      },
    }

    addNode(newNode)
  }

  const onDragStart = (event: React.DragEvent, nodeType: 'entry' | 'message' | 'action') => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  const otherUsers = users.filter(u => u.id !== currentUserId)

  return (
    <div className="flex items-center gap-2 bg-slate-800/95 backdrop-blur-sm rounded-lg px-3 py-2 shadow-lg border border-slate-700">
      <div className="flex gap-1.5">
        <button
          onClick={() => createNode('entry')}
          onDragStart={(e) => onDragStart(e, 'entry')}
          draggable
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-green-600 hover:bg-green-700 rounded transition-colors cursor-grab active:cursor-grabbing"
          title="Клик или перетащите на canvas"
        >
          <Phone className="w-3 h-3" />
          Точка входа
        </button>

        <button
          onClick={() => createNode('message')}
          onDragStart={(e) => onDragStart(e, 'message')}
          draggable
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 rounded transition-colors cursor-grab active:cursor-grabbing"
          title="Клик или перетащите на canvas"
        >
          <MessageSquare className="w-3 h-3" />
          Сообщение
        </button>

        <button
          onClick={() => createNode('action')}
          onDragStart={(e) => onDragStart(e, 'action')}
          draggable
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 rounded transition-colors cursor-grab active:cursor-grabbing"
          title="Клик или перетащите на canvas"
        >
          <Zap className="w-3 h-3" />
          Действие
        </button>
      </div>

      {otherUsers.length > 0 && (
        <>
          <div className="h-6 w-px bg-slate-700"></div>
          <div className="flex items-center gap-1.5">
            <Users className="w-3 h-3 text-slate-400" />
            <div className="flex -space-x-1">
              {otherUsers.slice(0, 3).map((user) => (
                <div
                  key={user.id}
                  className="w-5 h-5 rounded-full border border-slate-800 flex items-center justify-center text-[10px] font-bold"
                  style={{ backgroundColor: user.color }}
                  title={user.name}
                >
                  {user.name.charAt(user.name.length - 1)}
                </div>
              ))}
            </div>
            <span className="text-xs text-slate-400">
              {otherUsers.length}
            </span>
          </div>
        </>
      )}
      
      <div className={`w-1.5 h-1.5 rounded-full ml-1 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
    </div>
  )
}

