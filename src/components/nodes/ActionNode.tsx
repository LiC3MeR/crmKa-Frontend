import { memo, useState, useRef, useEffect } from 'react'
import { Handle, Position, NodeProps } from 'reactflow'
import { Zap, MoreVertical, Settings, Trash2, Power } from 'lucide-react'
import { NodeData } from '../../store/useFlowStore'
import { useFlowStore } from '../../store/useFlowStore'

const ActionNode = ({ data, selected, id }: NodeProps<NodeData>) => {
  const { setSelectedNode, setIsModalOpen, updateNodeData, deleteNode } = useFlowStore()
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

  const openSettings = (e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedNode({ id, type: 'action', position: { x: 0, y: 0 }, data })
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

  const actionLabels: Record<string, string> = {
    hangup: '📞 Завершение звонка',
    transfer: '👤 Перевод на оператора',
    voicemail: '📧 Голосовая почта',
    callback: '📞 Обратный звонок',
    sms: '📱 Отправка SMS'
  }

  const isActive = data.isActive ?? true

  return (
    <div 
      className={`px-4 py-3 shadow-lg rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 border-2 min-w-[180px] relative ${
        selected ? 'border-white' : 'border-purple-400'
      } ${!isActive ? 'opacity-50' : ''}`}
    >
      <Handle 
        type="target" 
        position={Position.Left} 
        className="!bg-purple-300"
      />

      <div className="flex items-center gap-2 mb-2">
        <Zap className="w-4 h-4" />
        <div className="font-semibold text-sm">{data.label || 'Действие'}</div>
        {!isActive && <span className="text-[10px] bg-red-500/30 px-1 rounded">OFF</span>}
      </div>
      
      <div className="text-xs opacity-90">
        {actionLabels[data.actionType || ''] || 'Выберите действие...'}
      </div>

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
    </div>
  )
}

export default memo(ActionNode)

