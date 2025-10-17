import { useState, useEffect } from 'react'
import { X, Upload, Trash2 } from 'lucide-react'
import { useFlowStore } from '../store/useFlowStore'

export default function NodeConfigModal() {
  const { selectedNode, isModalOpen, setIsModalOpen, updateNodeData, deleteNode } = useFlowStore()
  
  const [label, setLabel] = useState('')
  const [message, setMessage] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [useAudio, setUseAudio] = useState(false)
  const [actionType, setActionType] = useState('')

  useEffect(() => {
    if (selectedNode) {
      setLabel(selectedNode.data.label || '')
      setMessage(selectedNode.data.message || '')
      setAudioUrl(selectedNode.data.audioUrl || '')
      setUseAudio(!!selectedNode.data.audioUrl)
      setActionType(selectedNode.data.actionType || '')
    }
  }, [selectedNode])

  const handleSave = () => {
    if (!selectedNode) return

    updateNodeData(selectedNode.id, {
      label,
      message: useAudio ? '' : message,
      audioUrl: useAudio ? audioUrl : '',
      actionType,
    })

    setIsModalOpen(false)
  }

  const handleDelete = () => {
    if (!selectedNode) return
    deleteNode(selectedNode.id)
    setIsModalOpen(false)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // In production, upload to server
      setAudioUrl(URL.createObjectURL(file))
      setUseAudio(true)
    }
  }

  if (!isModalOpen || !selectedNode) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl shadow-2xl max-w-lg w-full">
        <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            Настройки блока
          </h2>
          <button
            onClick={() => setIsModalOpen(false)}
            className="p-1 hover:bg-slate-700 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Block name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Название блока
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none text-sm"
              placeholder="Название блока..."
            />
          </div>

          {/* Message/Audio for entry and message nodes */}
          {(selectedNode.data.type === 'entry' || selectedNode.data.type === 'message') && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Тип контента
                </label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={!useAudio}
                      onChange={() => setUseAudio(false)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Текст</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={useAudio}
                      onChange={() => setUseAudio(true)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Аудио</span>
                  </label>
                </div>
              </div>

              {!useAudio ? (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Текст сообщения
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none resize-none text-sm"
                    rows={4}
                    placeholder="Введите текст сообщения..."
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Аудио файл
                  </label>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="audio-upload"
                  />
                  <label
                    htmlFor="audio-upload"
                    className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg cursor-pointer transition-colors text-sm w-full justify-center"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{audioUrl ? 'Изменить аудио' : 'Загрузить аудио'}</span>
                  </label>
                  {audioUrl && (
                    <div className="mt-2 text-xs text-green-400 text-center">
                      ✓ Файл загружен
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Action type */}
          {selectedNode.data.type === 'action' && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Тип действия
              </label>
              <select
                value={actionType}
                onChange={(e) => setActionType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none text-sm"
              >
                <option value="">Выберите действие</option>
                <option value="hangup">📞 Завершение звонка</option>
                <option value="transfer">👤 Перевод на оператора</option>
                <option value="voicemail">📧 Голосовая почта</option>
                <option value="callback">📞 Обратный звонок</option>
                <option value="sms">📱 Отправка SMS</option>
              </select>
            </div>
          )}
        </div>

        <div className="border-t border-slate-700 px-6 py-4 flex gap-3 justify-between">
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4 inline mr-1" />
            Удалить
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              Отмена
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 text-sm bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

