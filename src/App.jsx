import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { ScaleIcon, SendIcon, SparklesIcon, LawIcon, BookIcon, ChevronIcon, CloseIcon } from './components/Icons';

const SUGGESTED_QUESTIONS = [
  { text: "¿Cuándo vence el plazo para pagar beneficios sociales?", category: "Beneficios Sociales", icon: "💰" },
  { text: "¿Cómo se calcula la indemnización por años de servicio?", category: "Indemnizaciones", icon: "📊" },
  { text: "¿Puedo despedir a una mujer embarazada?", category: "Inmovilidad Laboral", icon: "🤰" },
  { text: "¿Cuál es el salario mínimo para 2026?", category: "Salarios", icon: "💵" },
  { text: "¿Cuántos días de vacaciones me corresponden?", category: "Vacaciones", icon: "🏖️" },
  { text: "¿Qué hacer si no me pagan el finiquito?", category: "Procedimientos", icon: "⚖️" },
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  type: 'bot',
  content: `## Bienvenido al Asesor Legal Laboral

Soy un asistente especializado en **legislación laboral de Bolivia**. Puedo orientarte sobre:

- 📋 Beneficios sociales y finiquitos
- 🏛️ Despidos, retiros y terminaciones
- 📝 Contratos y condiciones de trabajo
- 💰 Salarios, aguinaldos y remuneraciones
- 🏖️ Vacaciones, descansos y licencias
- 👥 Derechos y deberes del trabajador

*Escribe tu consulta o usa las preguntas sugeridas.*`
};

function App() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('http://localhost:8000/categorias');
      setCategories(response.data.categorias || []);
    } catch (error) {
      console.error('Error cargando categorías:', error);
    }
  };

  const sendMessage = async (question, category = null) => {
    if (!question.trim() || isLoading) return;
    setSidebarOpen(false);

    setMessages(prev => [...prev, { id: Date.now(), type: 'user', content: question }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/consultar', {
        pregunta: question,
        categoria: category || selectedCategory || null
      });
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        content: response.data.respuesta,
        categoria: response.data.categoria,
        fuentes: response.data.fuentes,
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'bot',
        content: `**Error de conexión**\n\nNo se pudo contactar al servidor. Verifica que el backend esté activo en \`http://localhost:8000\`.\n\n*Detalle: ${error.message}*`,
      }]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-icon-wrap">
              <ScaleIcon className="header-icon" />
            </div>
            <div>
              <h1 className="header-title">Asesor Legal Laboral</h1>
              <p className="header-subtitle">Bolivia · Legislación Vigente</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="status-badge">
              <span className="status-dot" />
              <span>Mistral-7B</span>
            </div>
            <button onClick={clearChat} className="btn-ghost" title="Limpiar conversación">
              Limpiar
            </button>
            <button
              className="btn-ghost btn-icon-only"
              onClick={() => setSidebarOpen(v => !v)}
              title="Preguntas sugeridas"
              aria-label="Abrir preguntas sugeridas"
            >
              <SparklesIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category pills */}
        {categories.length > 0 && (
          <div className="category-bar">
            <button
              onClick={() => setSelectedCategory('')}
              className={`cat-pill ${!selectedCategory ? 'cat-pill--active' : ''}`}
            >
              Todas
            </button>
            {categories.slice(0, 8).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
                className={`cat-pill ${selectedCategory === cat ? 'cat-pill--active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Body */}
      <div className="app-body">
        {/* Chat */}
        <main className="chat-panel">
          <div className="messages-area">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message-row ${message.type === 'user' ? 'message-row--user' : 'message-row--bot'}`}
              >
                {message.type === 'bot' && (
                  <div className="bot-avatar" aria-hidden="true">⚖</div>
                )}
                <div className={`bubble ${message.type === 'user' ? 'bubble--user' : 'bubble--bot'}`}>
                  {message.type === 'bot' ? (
                    <>
                      <ReactMarkdown
                        components={{
                          h1: ({ node, ...props }) => <h3 className="md-h1" {...props} />,
                          h2: ({ node, ...props }) => <h4 className="md-h2" {...props} />,
                          h3: ({ node, ...props }) => <h5 className="md-h3" {...props} />,
                          p: ({ node, ...props }) => <p className="md-p" {...props} />,
                          ul: ({ node, ...props }) => <ul className="md-ul" {...props} />,
                          li: ({ node, ...props }) => <li className="md-li" {...props} />,
                          strong: ({ node, ...props }) => <strong className="md-strong" {...props} />,
                          blockquote: ({ node, ...props }) => <blockquote className="md-blockquote" {...props} />,
                          hr: ({ node, ...props }) => <hr className="md-hr" {...props} />,
                          code: ({ node, inline, ...props }) =>
                            inline
                              ? <code className="md-code-inline" {...props} />
                              : <code className="md-code-block" {...props} />,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                      {message.categoria && (
                        <div className="bubble-meta">
                          <span className="meta-tag">{message.categoria}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="bubble-user-text">{message.content}</p>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="message-row message-row--bot">
                <div className="bot-avatar" aria-hidden="true">⚖</div>
                <div className="bubble bubble--bot bubble--typing">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="input-area">
            {selectedCategory && (
              <div className="active-filter">
                <span>Filtro activo: <strong>{selectedCategory}</strong></span>
                <button onClick={() => setSelectedCategory('')} className="filter-clear">✕</button>
              </div>
            )}
            <form onSubmit={handleSubmit} className="input-form">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu consulta sobre derecho laboral boliviano..."
                className="chat-input"
                disabled={isLoading}
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="send-btn"
                aria-label="Enviar consulta"
              >
                <SendIcon className="send-icon" />
                <span className="send-label">Enviar</span>
              </button>
            </form>
            <p className="input-disclaimer">
              Orientación informativa · Consulta con un abogado para tu caso específico
            </p>
          </div>
        </main>

        {/* Sidebar */}
        <>
          {sidebarOpen && (
            <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
          )}
          <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
            <div className="sidebar-header">
              <div className="sidebar-title-row">
                <SparklesIcon className="sidebar-title-icon" />
                <h2 className="sidebar-title">Preguntas frecuentes</h2>
              </div>
              <button
                className="btn-ghost btn-icon-only"
                onClick={() => setSidebarOpen(false)}
                aria-label="Cerrar panel"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="suggested-list">
              {SUGGESTED_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(q.text, q.category)}
                  className="suggested-item"
                  disabled={isLoading}
                >
                  <span className="suggested-icon">{q.icon}</span>
                  <div className="suggested-text-wrap">
                    <p className="suggested-text">{q.text}</p>
                    <span className="suggested-cat">{q.category}</span>
                  </div>
                  <ChevronIcon className="suggested-arrow" />
                </button>
              ))}
            </div>

            <div className="sidebar-footer">
              <div className="sidebar-footer-row">
                <LawIcon className="sidebar-footer-icon" />
                <span>Legislación boliviana vigente</span>
              </div>
              <div className="sidebar-footer-row">
                <BookIcon className="sidebar-footer-icon" />
                <span>100+ consultas frecuentes</span>
              </div>
            </div>
          </aside>
        </>
      </div>
    </div>
  );
}

export default App;