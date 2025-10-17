import { memo, useState, useRef, useEffect } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { MessageSquare, Plus, MoreVertical, Settings, Trash2, Power } from 'lucide-react'
import { NodeData } from '../../store/useFlowStore'
import { useFlowStore } from '../../store/useFlowStore'
import IntentEditor from '../IntentEditor'
import IntentModal from '../IntentModal'

const MessageNode = ({ data, selected, id }: NodeProps<NodeData>) => {
  const { updateNodeData, setSelectedNode, setIsModalOpen, deleteNode } = useFlowStore()
  const [editingIntentIndex, setEditingIntentIndex] = useState<number | null>(null)
  const [showIntentModal, setShowIntentModal] = useState(false)
  const [showBlockMenu, setShowBlockMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowBlockMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const addIntent = (e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingIntentIndex(-1)
    setShowIntentModal(true)
  }

  const editIntent = (index: number) => {
    setEditingIntentIndex(index)
    setShowIntentModal(true)
  }

  const saveIntent = (name: string, keywords: string[]) => {
    const newIntents = [...(data.intents || [])]
    const intent = { name, keywords }
    
    if (editingIntentIndex === -1) {
      newIntents.push(intent)
    } else if (editingIntentIndex !== null) {
      newIntents[editingIntentIndex] = intent
    }
    
    updateNodeData(id, { intents: newIntents })
  }

  const deleteIntent = (index: number) => {
    const newIntents = (data.intents || []).filter((_, i) => i !== index)
    updateNodeData(id, { intents: newIntents })
  }

  const moveIntentUp = (index: number) => {
    if (index === 0) return
    const newIntents = [...(data.intents || [])]
    ;[newIntents[index - 1], newIntents[index]] = [newIntents[index], newIntents[index - 1]]
    updateNodeData(id, { intents: newIntents })
  }

  const moveIntentDown = (index: number) => {
    if (!data.intents || index >= data.intents.length - 1) return
    const newIntents = [...data.intents]
    ;[newIntents[index], newIntents[index + 1]] = [newIntents[index + 1], newIntents[index]]
    updateNodeData(id, { intents: newIntents })
  }

  const openSettings = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedNode({ id, type: 'message', position: { x: 0, y: 0 }, data })
    setIsModalOpen(true)
    setShowBlockMenu(false)
  }

  const toggleActive = (e: React.MouseEvent) => {
    e.stopPropagation()
    updateNodeData(id, { isActive: !(data.isActive ?? true) })
    setShowBlockMenu(false)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    deleteNode(id)
    setShowBlockMenu(false)
  }

  const isActive = data.isActive ?? true

  return (
    <div 
      className={`px-4 py-3 shadow-lg rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 border-2 min-w-[180px] relative ${
        selected ? 'border-white' : 'border-blue-400'
      } ${!isActive ? 'opacity-50' : ''}`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!bg-blue-300"
      />

      <div className="flex items-center gap-2 mb-2">
        <MessageSquare className="w-4 h-4" />
        <div className="font-semibold text-sm">{data.label || 'Сообщение'}</div>
        {!isActive && <span className="text-[10px] bg-red-500/30 px-1 rounded">OFF</span>}
      </div>
      
      <div className="text-xs opacity-90 mb-2">
        {data.message || 'Текст сообщения...'}
      </div>

      {data.audioUrl && (
        <div className="text-[10px] bg-white/20 rounded px-1.5 py-0.5 mb-2">
          🎵 Аудио
        </div>
      )}

      {data.intents && data.intents.length > 0 && (
        <div className="text-xs space-y-1 mb-2">
          <div className="font-semibold text-[10px] opacity-75">Интенты:</div>
          {data.intents.map((intent, idx) => (
            <IntentEditor
              key={idx}
              intent={intent}
              index={idx}
              total={data.intents!.length}
              onEdit={() => editIntent(idx)}
              onDelete={() => deleteIntent(idx)}
              onMoveUp={() => moveIntentUp(idx)}
              onMoveDown={() => moveIntentDown(idx)}
              color="#3b82f6"
            />
          ))}
        </div>
      )}

      <button
        onClick={addIntent}
        className="w-full py-1 px-2 bg-white/20 hover:bg-white/30 rounded text-xs flex items-center justify-center gap-1 transition-colors"
      >
        <Plus className="w-3 h-3" />
        Добавить интент
      </button>

      {/* Block menu */}
      <div className="absolute top-1.5 right-1.5" ref={menuRef}>
        <button 
          className="p-1 hover:bg-white/20 rounded"
          onClick={(e) => {
            e.stopPropagation()
            setShowBlockMenu(!showBlockMenu)
          }}
        >
          <MoreVertical className="w-3.5 h-3.5" />
        </button>

        {showBlockMenu && (
          <div className="absolute right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded shadow-lg py-1 z-50 min-w-[140px]">
            <button
              onClick={openSettings}
              className="w-full px-3 py-1.5 text-xs hover:bg-slate-700 flex items-center gap-2 text-left"
            >
              <Settings className="w-3 h-3" />
              Настройки
            </button>
            <button
              onClick={toggleActive}
              className="w-full px-3 py-1.5 text-xs hover:bg-slate-700 flex items-center gap-2 text-left"
            >
              <Power className="w-3 h-3" />
              {isActive ? 'Отключить' : 'Включить'}
            </button>
            <button
              onClick={handleDelete}
              className="w-full px-3 py-1.5 text-xs hover:bg-red-600 flex items-center gap-2 text-left text-red-400"
            >
              <Trash2 className="w-3 h-3" />
              Удалить
            </button>
          </div>
        )}
      </div>

      {/* Intent Modal */}
      <IntentModal
        isOpen={showIntentModal}
        intent={editingIntentIndex !== null && editingIntentIndex >= 0 ? data.intents?.[editingIntentIndex] || null : null}
        onClose={() => {
          setShowIntentModal(false)
          setEditingIntentIndex(null)
        }}
        onSave={saveIntent}
      />

      {/* Default source handle if no intents */}
      {(!data.intents || data.intents.length === 0) && (
        <Handle 
          type="source" 
          position={Position.Right} 
          id="default"
          className="!bg-blue-300 !w-4 !h-4"
        />
      )}
    </div>
  )
}

export default memo(MessageNode)

