import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Plus, Trash2, BookOpen } from 'lucide-react'
import { useIntentsLibrary } from '../store/useIntentsLibrary'

type IntentModalProps = {
  isOpen: boolean
  intent: { name: string; keywords: string[] } | null
  onClose: () => void
  onSave: (name: string, keywords: string[]) => void
}

export default function IntentModal({ isOpen, intent, onClose, onSave }: IntentModalProps) {
  const [name, setName] = useState('')
  const [keywords, setKeywords] = useState<string[]>([])
  const [showLibrary, setShowLibrary] = useState(false)
  const { intents: libraryIntents } = useIntentsLibrary()

  useEffect(() => {
    if (intent) {
      setName(intent.name)
      setKeywords(intent.keywords)
    } else {
      setName('')
      setKeywords([''])
    }
  }, [intent, isOpen])

  const loadFromLibrary = (libraryIntent: any) => {
    setName(libraryIntent.name)
    setKeywords([...libraryIntent.keywords])
    setShowLibrary(false)
  }

  const handleSave = () => {
    const filteredKeywords = keywords.filter(k => k.trim())
    if (name.trim() && filteredKeywords.length > 0) {
      onSave(name.trim(), filteredKeywords)
      onClose()
    }
  }

  const addKeyword = () => {
    setKeywords([...keywords, ''])
  }

  const updateKeyword = (index: number, value: string) => {
    const newKeywords = [...keywords]
    newKeywords[index] = value
    setKeywords(newKeywords)
  }

  const removeKeyword = (index: number) => {
    setKeywords(keywords.filter((_, i) => i !== index))
  }

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between sticky top-0 bg-slate-800 z-10">
          <h3 className="text-lg font-bold">
            {intent ? 'Редактировать интент' : 'Новый интент'}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Library quick select */}
          <div>
            <button
              onClick={() => setShowLibrary(!showLibrary)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              {showLibrary ? 'Скрыть библиотеку' : 'Выбрать из библиотеки'}
            </button>
            
            {showLibrary && (
              <div className="mt-2 grid grid-cols-2 gap-2 p-2 bg-slate-700/50 rounded-lg">
                {libraryIntents.map((libIntent) => (
                  <button
                    key={libIntent.id}
                    onClick={() => loadFromLibrary(libIntent)}
                    className="px-2 py-1.5 bg-slate-700 hover:bg-slate-600 rounded text-xs text-left transition-colors"
                  >
                    <div className="font-medium">{libIntent.name}</div>
                    <div className="text-[10px] opacity-75 truncate">
                      {libIntent.keywords.slice(0, 2).join(', ')}...
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Название интента
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
              placeholder="Например: Приветствие, Прощание"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">
                Ключевые слова
              </label>
              <button
                onClick={addKeyword}
                className="flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors"
              >
                <Plus className="w-3 h-3" />
                Добавить
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {keywords.map((keyword, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => updateKeyword(index, e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
                    placeholder="Привет, Здравствуй, Добрый день..."
                  />
                  {keywords.length > 1 && (
                    <button
                      onClick={() => removeKeyword(index)}
                      className="p-2.5 bg-red-600 hover:bg-red-700 rounded-lg transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Бот будет реагировать на любое из этих слов
            </p>
          </div>
        </div>

        <div className="border-t border-slate-700 px-6 py-4 flex gap-3 justify-end sticky bottom-0 bg-slate-800">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            Отмена
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || keywords.filter(k => k.trim()).length === 0}
            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors font-medium"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

