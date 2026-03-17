import { useEffect, useRef } from "react";

export default function ChatMessage({ message, isNew }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isNew && ref.current) {
      ref.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [isNew]);

  const isUser = message.role === "user";

  return (
    <div
      ref={ref}
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "16px",
        animation: "slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        opacity: 0,
        animationFillMode: "forwards",
      }}
    >
      {!isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #0066ff, #00d4ff)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginRight: 10, flexShrink: 0, fontSize: 14, fontWeight: 700,
          boxShadow: "0 0 16px rgba(0,212,255,0.4)",
          fontFamily: "Syne, sans-serif",
        }}>
          MM
        </div>
      )}

      <div style={{
        maxWidth: "72%",
        padding: "12px 18px",
        borderRadius: isUser ? "20px 20px 4px 20px" : "20px 20px 20px 4px",
        background: isUser
          ? "linear-gradient(135deg, rgba(0,102,255,0.8), rgba(0,212,255,0.6))"
          : "rgba(255,255,255,0.05)",
        backdropFilter: "blur(12px)",
        border: isUser
          ? "1px solid rgba(0,212,255,0.3)"
          : "1px solid rgba(255,255,255,0.07)",
        boxShadow: isUser
          ? "0 4px 24px rgba(0,102,255,0.3)"
          : "0 4px 24px rgba(0,0,0,0.2)",
        fontSize: 14,
        lineHeight: 1.65,
        color: "#f0f4ff",
        fontFamily: "DM Sans, sans-serif",
        wordBreak: "break-word",
      }}>
        {message.content}
        <div style={{
          fontSize: 10,
          color: "rgba(255,255,255,0.35)",
          marginTop: 6,
          textAlign: isUser ? "right" : "left",
        }}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>

      {isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #7c3aed, #0066ff)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginLeft: 10, flexShrink: 0, fontSize: 14, fontWeight: 700,
          fontFamily: "Syne, sans-serif",
          boxShadow: "0 0 16px rgba(124,58,237,0.4)",
        }}>
          U
        </div>
      )}
    </div>
  );
}