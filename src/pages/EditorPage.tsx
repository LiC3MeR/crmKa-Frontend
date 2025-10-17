import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, Play, X } from 'lucide-react';
import FlowEditor from '../components/FlowEditor';
import Toolbar from '../components/Toolbar';
import { useCollaboration } from '../hooks/useCollaboration';
import { useBotsStore } from '../store/useBotsStore';
import { useFlowStore } from '../store/useFlowStore';
import { useAuthStore } from '../store/useAuthStore';
import { telegramAPI } from '../services/api';

export default function EditorPage() {
  const { botId } = useParams<{ botId: string }>();
  const navigate = useNavigate();
  const { connect } = useCollaboration();
  const { currentBot, fetchBot, updateBot } = useBotsStore();
  const { nodes, edges } = useFlowStore();
  const { user, logout } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showTesterPanel, setShowTesterPanel] = useState(false);
  const [testMessage, setTestMessage] = useState('');
  
  type ChatMessage = {
    type: 'user' | 'bot' | 'system';
    text: string;
    timestamp: Date;
  };
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string | undefined>();
  const [isDialogEnded, setIsDialogEnded] = useState(false);
  const [initialFlowState, setInitialFlowState] = useState<{nodes: any[], edges: any[]} | null>(null);

  useEffect(() => {
    if (botId) {
      fetchBot(botId);
    }
    connect();
  }, [botId]);

  useEffect(() => {
    if (currentBot && currentBot.flowData) {
      const flowData = currentBot.flowData;
      useFlowStore.getState().setNodes(flowData.nodes || []);
      useFlowStore.getState().setEdges(flowData.edges || []);
      setInitialFlowState({ nodes: flowData.nodes || [], edges: flowData.edges || [] });
      setHasUnsavedChanges(false);
    }
  }, [currentBot]);

  // Track changes
  useEffect(() => {
    if (!initialFlowState) return;
    
    const currentState = JSON.stringify({ nodes, edges });
    const initialState = JSON.stringify(initialFlowState);
    setHasUnsavedChanges(currentState !== initialState);
  }, [nodes, edges, initialFlowState]);

  const handleSave = async () => {
    if (!botId || !hasUnsavedChanges) return;
    setIsSaving(true);
    try {
      await updateBot(botId, {
        flowData: { nodes, edges }
      });
      setInitialFlowState({ nodes: [...nodes], edges: [...edges] });
      setHasUnsavedChanges(false);
      // Show success
      setTimeout(() => setIsSaving(false), 1000);
    } catch (error) {
      setIsSaving(false);
      alert('Ошибка сохранения');
    }
  };

  const handleTest = async () => {
    if (!botId || !testMessage.trim()) return;
    
    const userMessage = testMessage.trim();
    
    // Add user message to history
    setChatHistory(prev => [...prev, {
      type: 'user',
      text: userMessage,
      timestamp: new Date()
    }]);
    
    setTestMessage('');
    
    try {
      const result = await telegramAPI.test(botId, userMessage, currentNodeId);
      
      if (result.success) {
        // Add bot response to history
        setChatHistory(prev => [...prev, {
          type: 'bot',
          text: result.message || 'Нет ответа',
          timestamp: new Date()
        }]);
        
        // Update state
        setCurrentNodeId(result.nextNodeId);
        setIsDialogEnded(result.ended || false);
        
        // Add system message if dialog ended
        if (result.ended) {
          setChatHistory(prev => [...prev, {
            type: 'system',
            text: 'Диалог завершен. Отправьте "/start" для начала заново.',
            timestamp: new Date()
          }]);
        }
      } else {
        setChatHistory(prev => [...prev, {
          type: 'system',
          text: `Ошибка: ${result.message}`,
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setChatHistory(prev => [...prev, {
        type: 'system',
        text: 'Ошибка тестирования',
        timestamp: new Date()
      }]);
    }
  };
  
  const resetChat = () => {
    setChatHistory([]);
    setCurrentNodeId(undefined);
    setIsDialogEnded(false);
    setTestMessage('');
  };
  
  const startChat = async () => {
    resetChat();
    if (!botId) return;
    
    try {
      const result = await telegramAPI.test(botId, '/start');
      if (result.success) {
        setChatHistory([{
          type: 'bot',
          text: result.message || 'Привет!',
          timestamp: new Date()
        }]);
        setCurrentNodeId(result.nextNodeId);
        setIsDialogEnded(false);
      }
    } catch (error) {
      console.error('Failed to start chat:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-full h-full bg-slate-900 text-white flex flex-col">
      {/* Simple top bar */}
      <div className="h-12 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1 px-2 py-1 hover:bg-slate-700 rounded text-sm transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            Назад
          </button>
          <div className="h-6 w-px bg-slate-700"></div>
          <h1 className="text-sm font-semibold">{currentBot?.name || 'Загрузка...'}</h1>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="px-2 py-1 hover:bg-slate-700 rounded transition-colors"
          >
            Выйти
          </button>
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas area */}
        <div className="flex-1 flex flex-col relative">
          <FlowEditor />
          
          {/* Bottom toolbar */}
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10">
            <Toolbar />
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowTesterPanel(!showTesterPanel)}
                className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  showTesterPanel 
                    ? 'bg-purple-600 hover:bg-purple-700' 
                    : 'bg-slate-700 hover:bg-slate-600'
                }`}
              >
                <Play className="w-3 h-3" />
                Тест
              </button>

              <button
                onClick={handleSave}
                disabled={!hasUnsavedChanges || isSaving}
                className={`flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  isSaving 
                    ? 'bg-green-600' 
                    : hasUnsavedChanges
                    ? 'bg-blue-600 hover:bg-blue-700'
                    : 'bg-slate-700 opacity-50 cursor-not-allowed'
                }`}
              >
                <Save className="w-3 h-3" />
                {isSaving ? 'Сохранено!' : hasUnsavedChanges ? 'Сохранить' : 'Сохранено'}
              </button>
            </div>
          </div>
        </div>

        {/* Tester side panel */}
        {showTesterPanel && (
          <div className="w-96 bg-slate-800 border-l border-slate-700 flex flex-col flex-shrink-0">
            <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm">Тестирование бота</h3>
                <p className="text-xs text-slate-400">Интерактивный диалог</p>
              </div>
              <button
                onClick={() => setShowTesterPanel(false)}
                className="p-1 hover:bg-slate-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-3 py-2 border-b border-slate-700 flex gap-2">
              <button
                onClick={startChat}
                className="flex-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors"
              >
                🔄 Начать заново
              </button>
            </div>

            {/* Chat area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {chatHistory.length === 0 ? (
                <div className="text-center text-slate-400 py-8 text-sm">
                  <p className="mb-3">Нажмите "Начать заново"</p>
                  <button
                    onClick={startChat}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-xs transition-colors"
                  >
                    Начать диалог
                  </button>
                </div>
              ) : (
                chatHistory.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                        msg.type === 'user'
                          ? 'bg-blue-600'
                          : msg.type === 'bot'
                          ? 'bg-slate-700'
                          : 'bg-yellow-600/20 text-yellow-400 text-xs'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                      <div className="text-[10px] opacity-50 mt-1">
                        {msg.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-slate-700">
              {isDialogEnded && (
                <div className="mb-2 text-center text-xs text-yellow-400">
                  ⚠️ Диалог завершен
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testMessage}
                  onChange={(e) => setTestMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleTest()}
                  className="flex-1 px-3 py-1.5 text-sm bg-slate-700 border border-slate-600 rounded focus:border-blue-500 focus:outline-none"
                  placeholder="Введите сообщение..."
                  disabled={chatHistory.length === 0}
                />
                <button
                  onClick={handleTest}
                  disabled={!testMessage.trim() || chatHistory.length === 0}
                  className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

