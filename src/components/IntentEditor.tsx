import { useState, useRef, useEffect } from 'react'
import { MoreVertical, Trash2, ChevronUp, ChevronDown, Edit } from 'lucide-react'
import { Handle, Position } from 'reactflow'

type IntentEditorProps = {
  intent: { name: string; keywords: string[] }
  index: number
  total: number
  onEdit: () => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  color: string
}

export default function IntentEditor({ 
  intent, 
  index, 
  total, 
  onEdit,
  onDelete, 
  onMoveUp, 
  onMoveDown,
  color 
}: IntentEditorProps) {
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="bg-white/20 rounded px-2 py-1.5 relative pr-8 flex items-center justify-between group">
      <div className="flex-1 cursor-pointer" onClick={(e) => {
        e.stopPropagation()
        onEdit()
      }}>
        <div className="font-medium text-xs">{intent.name}</div>
        <div className="text-[10px] opacity-75 truncate">
          {intent.keywords.join(', ')}
        </div>
      </div>
      
      <div className="relative" ref={menuRef}>
        <button
          onClick={(e) => {
            e.stopPropagation()
            setShowMenu(!showMenu)
          }}
          className="p-0.5 hover:bg-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical className="w-3 h-3" />
        </button>

        {showMenu && (
          <div className="absolute right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded shadow-lg py-1 z-50 min-w-[130px]">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onEdit()
                setShowMenu(false)
              }}
              className="w-full px-3 py-1.5 text-xs hover:bg-slate-700 flex items-center gap-2 text-left"
            >
              <Edit className="w-3 h-3" />
              Редактировать
            </button>
            {index > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onMoveUp()
                  setShowMenu(false)
                }}
                className="w-full px-3 py-1.5 text-xs hover:bg-slate-700 flex items-center gap-2 text-left"
              >
                <ChevronUp className="w-3 h-3" />
                Выше
              </button>
            )}
            {index < total - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onMoveDown()
                  setShowMenu(false)
                }}
                className="w-full px-3 py-1.5 text-xs hover:bg-slate-700 flex items-center gap-2 text-left"
              >
                <ChevronDown className="w-3 h-3" />
                Ниже
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
                setShowMenu(false)
              }}
              className="w-full px-3 py-1.5 text-xs hover:bg-red-600 flex items-center gap-2 text-left text-red-400"
            >
              <Trash2 className="w-3 h-3" />
              Удалить
            </button>
          </div>
        )}
      </div>

      {/* Handle для интента */}
      <Handle
        type="source"
        position={Position.Right}
        id={`intent-${index}`}
        className={`!w-3 !h-3 !right-[-6px]`}
        style={{ 
          top: '50%', 
          transform: 'translateY(-50%)',
          background: color,
          border: '2px solid white'
        }}
      />
    </div>
  )
}


