import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import ChatPage from "./pages/ChatPage";
import CursorGlow from "./components/CursorGlow";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);

  return (
    <>
      <CursorGlow />
      {!user ? (
        <LoginPage onLogin={setUser} />
      ) : (
        <ChatPage user={user} onLogout={() => setUser(null)} />
      )}
    </>
  );
}