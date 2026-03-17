import { useState, useRef, useEffect, useCallback } from "react";
import ChatMessage from "../components/ChatMessage";
import TypingIndicator from "../components/TypingIndicator";
import { useChat } from "../hooks/useChat";

const CHAT_SESSIONS_KEY = "mm_chat_sessions";

function loadSessions() {
  try {
    return JSON.parse(localStorage.getItem(CHAT_SESSIONS_KEY)) || [];
  } catch { return []; }
}

function saveSessions(sessions) {
  localStorage.setItem(CHAT_SESSIONS_KEY, JSON.stringify(sessions));
}

export default function ChatPage({ user, onLogout }) {
  const { messages, loading, error, sendMessage, clearChat, setMessagesExternal } = useChat();
  const [input, setInput] = useState("");
  const [sessions, setSessions] = useState(loadSessions);
  const [activeSession, setActiveSession] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const saveSession = useCallback(() => {
    if (messages.length <= 1) return;
    const title = messages.find(m => m.role === "user")?.content?.slice(0, 40) || "Untitled";
    const session = {
      id: Date.now(),
      title,
      messages,
      date: new Date().toLocaleDateString(),
    };
    const updated = [session, ...sessions.slice(0, 19)];
    setSessions(updated);
    saveSessions(updated);
    setActiveSession(session.id);
  }, [messages, sessions]);

  const loadSession = (session) => {
    if (setMessagesExternal) setMessagesExternal(session.messages);
    setActiveSession(session.id);
  };

  const deleteSession = (id, e) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    saveSessions(updated);
    if (activeSession === id) setActiveSession(null);
  };

  const handleNewChat = () => {
    saveSession();
    clearChat();
    setActiveSession(null);
  };

  const handleSend = () => {
    if (!input.trim() || loading) return;
    sendMessage(input.trim());
    setInput("");
    inputRef.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestions = [
    "Latest AI news today",
    "Tech industry trends",
    "Media bias analysis",
    "Top global stories",
  ];

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      width: "100vw",
      overflow: "hidden",
      background: "#03060f",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        * { box-sizing: border-box; }

        .sidebar {
          width: 260px;
          min-width: 260px;
          height: 100vh;
          background: rgba(255,255,255,0.025);
          border-right: 1px solid rgba(255,255,255,0.06);
          display: flex;
          flex-direction: column;
          transition: width 0.3s cubic-bezier(0.4,0,0.2,1), min-width 0.3s;
          overflow: hidden;
          backdrop-filter: blur(20px);
        }
        .sidebar.closed { width: 0; min-width: 0; }

        .sidebar-logo {
          padding: 18px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          gap: 11px;
          white-space: nowrap;
        }

        .logo-icon {
          width: 34px; height: 34px;
          border-radius: 10px;
          background: linear-gradient(135deg, #0057e7, #00c6ff);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Syne', sans-serif;
          font-weight: 800; font-size: 12px;
          color: #fff;
          flex-shrink: 0;
          box-shadow: 0 0 18px rgba(0,150,255,0.25);
        }

        .logo-text {
          font-family: 'Syne', sans-serif;
          font-size: 14px;
          font-weight: 700;
          color: rgba(255,255,255,0.85);
          white-space: nowrap;
          flex: 1;
        }

        .new-chat-btn {
          margin: 14px 14px 10px;
          padding: 10px 14px;
          border-radius: 10px;
          border: 1px solid rgba(0,198,255,0.2);
          background: rgba(0,100,255,0.08);
          color: rgba(0,198,255,0.85);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .new-chat-btn:hover {
          background: rgba(0,100,255,0.15);
          border-color: rgba(0,198,255,0.4);
          color: #00c6ff;
        }

        .history-label {
          padding: 10px 18px 6px;
          font-size: 10px;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.2);
          font-family: 'Syne', sans-serif;
          font-weight: 600;
          white-space: nowrap;
        }

        .history-list {
          flex: 1;
          overflow-y: auto;
          padding: 4px 10px;
        }
        .history-list::-webkit-scrollbar { width: 3px; }
        .history-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 10px; }

        .history-item {
          padding: 10px 12px;
          border-radius: 9px;
          cursor: pointer;
          transition: all 0.18s;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 2px;
        }
        .history-item:hover { background: rgba(255,255,255,0.05); }
        .history-item.active { background: rgba(0,100,255,0.1); border: 1px solid rgba(0,198,255,0.15); }

        .history-item-text { flex: 1; overflow: hidden; }
        .history-title {
          font-size: 12.5px;
          color: rgba(255,255,255,0.65);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.4;
        }
        .history-date {
          font-size: 10px;
          color: rgba(255,255,255,0.2);
          margin-top: 2px;
        }

        .delete-btn {
          opacity: 0;
          background: none;
          border: none;
          color: rgba(255,100,100,0.6);
          cursor: pointer;
          padding: 2px 4px;
          border-radius: 4px;
          font-size: 14px;
          transition: opacity 0.2s, color 0.2s;
          flex-shrink: 0;
        }
        .history-item:hover .delete-btn { opacity: 1; }
        .delete-btn:hover { color: rgba(255,100,100,1); }

        .empty-history {
          padding: 24px 18px;
          text-align: center;
          color: rgba(255,255,255,0.15);
          font-size: 12px;
          line-height: 1.8;
        }

        .sidebar-footer {
          padding: 14px;
          border-top: 1px solid rgba(255,255,255,0.05);
        }

        .user-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          margin-bottom: 8px;
          background: rgba(255,255,255,0.03);
        }
        .user-avatar {
          width: 30px; height: 30px;
          border-radius: 8px;
          background: linear-gradient(135deg, #7c3aed, #0057e7);
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 700;
          font-family: 'Syne', sans-serif;
          color: #fff;
          flex-shrink: 0;
        }
        .user-name {
          font-size: 13px;
          color: rgba(255,255,255,0.6);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .logout-btn {
          width: 100%;
          padding: 10px;
          border-radius: 10px;
          border: 1px solid rgba(255,80,80,0.15);
          background: rgba(255,50,50,0.05);
          color: rgba(255,120,120,0.7);
          font-size: 12.5px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          white-space: nowrap;
        }
        .logout-btn:hover {
          background: rgba(255,50,50,0.12);
          border-color: rgba(255,80,80,0.3);
          color: rgba(255,140,140,1);
        }

        .chat-main {
          flex: 1;
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow: hidden;
          min-width: 0;
        }

        .chat-topbar {
          height: 58px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          display: flex;
          align-items: center;
          padding: 0 24px;
          gap: 14px;
          background: rgba(255,255,255,0.015);
          backdrop-filter: blur(20px);
          flex-shrink: 0;
        }

        .toggle-btn {
          width: 32px; height: 32px;
          border-radius: 8px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.4);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .toggle-btn:hover { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.7); }

        .topbar-title {
          font-family: 'Syne', sans-serif;
          font-size: 15px;
          font-weight: 700;
          color: rgba(255,255,255,0.8);
        }

        .status-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #00d68f;
          box-shadow: 0 0 8px #00d68f;
          animation: pulse-glow 2s ease infinite;
          flex-shrink: 0;
        }
        @keyframes pulse-glow {
          0%,100% { opacity: 0.7; }
          50% { opacity: 1; }
        }

        .status-text {
          font-size: 12px;
          color: rgba(255,255,255,0.3);
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 28px 10vw;
          scroll-behavior: smooth;
        }
        .messages-area::-webkit-scrollbar { width: 3px; }
        .messages-area::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.07); border-radius: 10px; }

        @media (max-width: 900px) {
          .messages-area { padding: 24px; }
          .input-bar { padding: 14px 20px 18px; }
          .suggestions-row { padding: 0 20px 14px; }
        }

        .suggestions-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          justify-content: center;
          padding: 0 10vw 16px;
          animation: slide-up 0.5s ease 0.2s forwards;
          opacity: 0;
          animation-fill-mode: forwards;
        }

        .chip {
          padding: 7px 16px;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.07);
          background: rgba(255,255,255,0.03);
          color: rgba(255,255,255,0.4);
          font-size: 12px;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .chip:hover {
          background: rgba(0,150,255,0.08);
          border-color: rgba(0,198,255,0.25);
          color: rgba(0,198,255,0.8);
        }

        .input-bar {
          padding: 16px 10vw 20px;
          background: rgba(255,255,255,0.015);
          border-top: 1px solid rgba(255,255,255,0.05);
          flex-shrink: 0;
        }

        .input-wrapper {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          padding: 10px 12px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .input-wrapper:focus-within {
          border-color: rgba(0,198,255,0.25);
          box-shadow: 0 0 0 3px rgba(0,150,255,0.06);
        }

        .chat-textarea {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: rgba(255,255,255,0.85);
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          resize: none;
          min-height: 24px;
          max-height: 120px;
          line-height: 1.6;
          padding: 2px 0;
        }
        .chat-textarea::placeholder { color: rgba(255,255,255,0.2); }

        .send-btn {
          width: 38px; height: 38px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #0057e7, #00c6ff);
          color: #fff;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: transform 0.18s, box-shadow 0.18s, opacity 0.18s;
          box-shadow: 0 4px 18px rgba(0,100,255,0.3);
          flex-shrink: 0;
        }
        .send-btn:hover:not(:disabled) {
          transform: scale(1.07);
          box-shadow: 0 6px 24px rgba(0,100,255,0.45);
        }
        .send-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        .input-hint {
          text-align: center;
          font-size: 11px;
          color: rgba(255,255,255,0.15);
          margin-top: 10px;
        }

        .error-bar {
          margin: 0 10vw 12px;
          padding: 11px 16px;
          border-radius: 10px;
          background: rgba(255,77,109,0.08);
          border: 1px solid rgba(255,77,109,0.18);
          color: rgba(255,120,140,0.9);
          font-size: 13px;
          animation: fade-in 0.3s ease;
        }

        @keyframes slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      {/* ── SIDEBAR ── */}
      <div className={`sidebar${sidebarOpen ? "" : " closed"}`}>

        {/* Logo row — hamburger lives here when sidebar is open */}
        <div className="sidebar-logo">
          <div className="logo-icon">MM</div>
          <span className="logo-text">Media Modulator</span>
          <button
            className="toggle-btn"
            onClick={() => setSidebarOpen(false)}
            title="Close sidebar"
            style={{ marginLeft: "auto", flexShrink: 0 }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* New Chat */}
        <button className="new-chat-btn" onClick={handleNewChat}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          New Chat
        </button>

        {/* History */}
        <div className="history-label">Chat History</div>
        <div className="history-list">
          {sessions.length === 0 ? (
            <div className="empty-history">
              No history yet.<br/>Start a conversation.
            </div>
          ) : sessions.map(s => (
            <div
              key={s.id}
              className={`history-item${activeSession === s.id ? " active" : ""}`}
              onClick={() => loadSession(s)}
            >
              <div className="history-item-text">
                <div className="history-title">{s.title}</div>
                <div className="history-date">{s.date}</div>
              </div>
              <button className="delete-btn" onClick={(e) => deleteSession(s.id, e)}>×</button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="user-row">
            <div className="user-avatar">{user.username?.[0]?.toUpperCase()}</div>
            <span className="user-name">{user.username}</span>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Sign Out
          </button>
        </div>
      </div>

      {/* ── MAIN AREA ── */}
      <div className="chat-main">

        {/* Topbar — hamburger only appears here when sidebar is CLOSED */}
        <div className="chat-topbar">
          {!sidebarOpen && (
            <button
              className="toggle-btn"
              onClick={() => setSidebarOpen(true)}
              title="Open sidebar"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
          )}
          
          <span className="topbar-title">Media Modulator AI</span>
          <span className="status-text">RAG · Mistral · NewsData</span>
        </div>

        {/* Messages */}
        <div className="messages-area">
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} isNew={i === messages.length - 1} />
          ))}
          {loading && <TypingIndicator />}
          {error && <div className="error-bar">⚠ {error}</div>}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 2 && (
          <div className="suggestions-row">
            {suggestions.map(s => (
              <button key={s} className="chip" onClick={() => { setInput(s); inputRef.current?.focus(); }}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="input-bar">
          <div className="input-wrapper">
            <textarea
              ref={inputRef}
              className="chat-textarea"
              placeholder="Ask about any news, media, or topic..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
            />
            <button
              className="send-btn"
              onClick={handleSend}
              disabled={!input.trim() || loading}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M22 2L11 13" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
                <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
          {/* <p className="input-hint">
            Enter to send · Shift+Enter for new line · Logged in as <span style={{ color: "rgba(0,198,255,0.5)" }}>{user.username}</span>
          </p> */}
        </div>
      </div>
    </div>
  );
}