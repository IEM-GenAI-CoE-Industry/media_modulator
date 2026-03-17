import { useState, useCallback } from "react";

export function useChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm the Media Modulator AI. Ask me anything about the latest news, media trends, or any topic you'd like to explore.",
      timestamp: Date.now(),
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(async (query) => {
    if (!query.trim()) return;

    const userMsg = { role: "user", content: query, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error: ${res.status}`);
      }

      const data = await res.json();
      console.log("Backend response:", data); // debug — remove later

      const reply = data.answer || data.response || data.message || JSON.stringify(data);

      setMessages(prev => [...prev, {
        role: "assistant",
        content: reply,
        timestamp: Date.now(),
      }]);

    } catch (err) {
      console.error("Chat error:", err);
      setError(err.message || "Something went wrong. Is the backend running?");
    } finally {
      setLoading(false); // ← this ALWAYS runs now, no matter what
    }
  }, []);

  const clearChat = useCallback(() => {
    setMessages([{
      role: "assistant",
      content: "New conversation started. How can I help you?",
      timestamp: Date.now(),
    }]);
    setError(null);
  }, []);

  const setMessagesExternal = useCallback((msgs) => {
    setMessages(msgs);
    setError(null);
  }, []);

  return { messages, loading, error, sendMessage, clearChat, setMessagesExternal };
}