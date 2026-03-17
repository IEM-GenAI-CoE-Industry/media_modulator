import { useState } from "react";
import GlassCard from "../components/GlassCard";

const DEFAULT_USERS = [
  { username: "admin", email: "admin@", password: "123456" }
];

export default function LoginPage({ onLogin }) {
  const [tab, setTab] = useState("signin"); // "signin" | "signup"
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [users, setUsers] = useState(DEFAULT_USERS);

  const updateField = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(e => ({ ...e, [key]: null }));
  };

  const validateSignIn = () => {
    const e = {};
    if (!form.username.trim()) e.username = "Username is required";
    if (!form.password) e.password = "Password is required";
    return e;
  };

  const validateSignUp = () => {
    const e = {};
    if (!form.username.trim()) e.username = "Username is required";
    if (!form.email.includes("@")) e.email = "Valid email required";
    if (form.password.length < 6) e.password = "Min 6 characters";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    if (users.find(u => u.username === form.username)) e.username = "Username already taken";
    return e;
  };

  const handleSubmit = async () => {
    const e = tab === "signin" ? validateSignIn() : validateSignUp();
    if (Object.keys(e).length) {
      setErrors(e);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));

    if (tab === "signin") {
      const match = users.find(
        u => u.username === form.username && u.password === form.password
      );
      if (!match) {
        setErrors({ password: "Invalid username or password" });
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setLoading(false);
        return;
      }
      onLogin({ username: match.username, email: match.email });
    } else {
      const newUser = { username: form.username, email: form.email, password: form.password };
      setUsers(prev => [...prev, newUser]);
      onLogin({ username: newUser.username, email: newUser.email });
    }

    setLoading(false);
  };

  const handleKey = (e, currentKey) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const currentIndex = fields.findIndex(f => f.key === currentKey);
      const nextField = fields[currentIndex + 1];
      if (nextField) {
        // Focus next field
        document.getElementById(`field-${nextField.key}`)?.focus();
      } else {
        // Last field — submit
        handleSubmit();
      }
    }
  };
  const switchTab = (t) => {
    setTab(t);
    setForm({ username: "", email: "", password: "", confirmPassword: "" });
    setErrors({});
  };

  const signinFields = [
    { key: "username", label: "Username", placeholder: "Enter your username", type: "text" },
    { key: "password", label: "Password", placeholder: "••••••••", type: "password" },
  ];

  const signupFields = [
    { key: "username", label: "Username", placeholder: "Choose a username", type: "text" },
    { key: "email", label: "Email", placeholder: "your@email.com", type: "email" },
    { key: "password", label: "Password", placeholder: "Min 6 characters", type: "password" },
    { key: "confirmPassword", label: "Confirm Password", placeholder: "Repeat password", type: "password" },
  ];

  const fields = tab === "signin" ? signinFields : signupFields;

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    }}>
      {/* Floating orbs */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
        {[
          { w: 300, h: 300, top: "10%", left: "5%", color: "rgba(0,102,255,0.12)", delay: "0s" },
          { w: 200, h: 200, top: "60%", right: "8%", color: "rgba(0,212,255,0.1)", delay: "2s" },
          { w: 150, h: 150, bottom: "15%", left: "20%", color: "rgba(124,58,237,0.08)", delay: "1s" },
        ].map((orb, i) => (
          <div key={i} style={{
            position: "absolute",
            width: orb.w, height: orb.h,
            top: orb.top, left: orb.left, right: orb.right, bottom: orb.bottom,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${orb.color}, transparent 70%)`,
            animation: `float-orb 6s ease-in-out ${orb.delay} infinite`,
            filter: "blur(30px)",
          }} />
        ))}
      </div>

      <div style={{
        width: "100%",
        maxWidth: 440,
        animation: "slide-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        opacity: 0,
        animationFillMode: "forwards",
      }}>
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{
            fontFamily: "Syne, sans-serif",
            fontSize: 28, fontWeight: 800,
            background: "linear-gradient(90deg, #f0f4ff, #00d4ff)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: 6,
          }}>
            Media Modulator
          </h1>

          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>
            {tab === "signin" ? "Welcome back. Sign in to continue." : "Create your account to get started."}
          </p>
        </div>

        <GlassCard style={{
          padding: 32,
          animation: shake ? "shake 0.4s ease" : "none",
        }}>
          <style>{`
            @keyframes shake {
              0%, 100% { transform: translateX(0); }
              20%, 60% { transform: translateX(-8px); }
              40%, 80% { transform: translateX(8px); }
            }
            @keyframes spin { to { transform: rotate(360deg); } }

            .tab-row {
              display: flex;
              background: rgba(255,255,255,0.04);
              border: 1px solid rgba(255,255,255,0.07);
              border-radius: 12px;
              padding: 4px;
              margin-bottom: 28px;
            }
            .tab-btn {
              flex: 1;
              padding: 9px;
              border: none;
              border-radius: 9px;
              font-family: 'Syne', sans-serif;
              font-size: 13px;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.22s;
              background: none;
              color: rgba(255,255,255,0.35);
              letter-spacing: 0.3px;
            }
            .tab-btn.active {
              background: linear-gradient(135deg, rgba(0,87,231,0.7), rgba(0,198,255,0.5));
              color: #fff;
              box-shadow: 0 2px 14px rgba(0,100,255,0.3);
            }
            .tab-btn:not(.active):hover {
              color: rgba(255,255,255,0.6);
              background: rgba(255,255,255,0.04);
            }

            .glass-input {
              width: 100%;
              padding: 13px 16px;
              background: rgba(255,255,255,0.04);
              border: 1px solid rgba(255,255,255,0.08);
              border-radius: 11px;
              color: #f0f4ff;
              font-family: 'DM Sans', sans-serif;
              font-size: 14px;
              outline: none;
              transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
              box-sizing: border-box;
            }
            .glass-input::placeholder { color: rgba(255,255,255,0.2); }
            .glass-input:focus {
              border-color: rgba(0,198,255,0.45);
              box-shadow: 0 0 0 3px rgba(0,198,255,0.08);
              background: rgba(255,255,255,0.06);
            }
            .glass-input.error-field {
              border-color: rgba(255,77,109,0.5);
              box-shadow: 0 0 0 3px rgba(255,77,109,0.08);
            }

            .field-label {
              display: block;
              font-size: 11px;
              font-weight: 600;
              color: rgba(255,255,255,0.4);
              margin-bottom: 7px;
              text-transform: uppercase;
              letter-spacing: 0.9px;
              font-family: 'Syne', sans-serif;
            }

            .submit-btn {
              width: 100%;
              padding: 14px;
              border: none;
              border-radius: 11px;
              background: linear-gradient(135deg, #0057e7, #00c6ff);
              color: #fff;
              font-family: 'Syne', sans-serif;
              font-size: 14px;
              font-weight: 700;
              cursor: pointer;
              transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
              box-shadow: 0 4px 24px rgba(0,100,255,0.35);
              letter-spacing: 0.4px;
              margin-top: 6px;
            }
            .submit-btn:hover:not(:disabled) {
              transform: translateY(-2px);
              box-shadow: 0 8px 32px rgba(0,100,255,0.5);
            }
            .submit-btn:active:not(:disabled) { transform: translateY(0); }
            .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

            .hint-text {
              text-align: center;
              font-size: 11.5px;
              color: rgba(255,255,255,0.2);
              margin-top: 18px;
              line-height: 1.7;
            }
            .hint-text span {
              color: rgba(0,198,255,0.5);
              cursor: pointer;
              transition: color 0.2s;
            }
            .hint-text span:hover { color: rgba(0,198,255,0.85); }

            .default-creds {
              margin-top: 16px;
              padding: 10px 14px;
              border-radius: 9px;
              background: rgba(0,198,255,0.05);
              border: 1px solid rgba(0,198,255,0.1);
              font-size: 11.5px;
              color: rgba(0,198,255,0.5);
              text-align: center;
              font-family: 'DM Sans', sans-serif;
              line-height: 1.8;
            }
          `}</style>

          {/* Tab switcher */}
          <div className="tab-row">
            <button
              className={`tab-btn${tab === "signin" ? " active" : ""}`}
              onClick={() => switchTab("signin")}
            >
              Sign In
            </button>
            <button
              className={`tab-btn${tab === "signup" ? " active" : ""}`}
              onClick={() => switchTab("signup")}
            >
              Sign Up
            </button>
          </div>

          {/* Fields */}
          {fields.map(field => (
            <div key={field.key} style={{ marginBottom: 18 }}>
              <label className="field-label">{field.label}</label>
              <input
                id={`field-${field.key}`} 
                className={`glass-input${errors[field.key] ? " error-field" : ""}`}
                type={field.type}
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={e => updateField(field.key, e.target.value)}
                onKeyDown={e => handleKey(e, field.key)}
                autoComplete="off"
              />
              {errors[field.key] && (
                <p style={{ color: "#ff4d6d", fontSize: 11.5, marginTop: 5 }}>
                  ⚠ {errors[field.key]}
                </p>
              )}
            </div>
          ))}

          {/* Submit */}
          <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" style={{ animation: "spin 1s linear infinite" }}>
                  <circle cx="12" cy="12" r="10" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
                </svg>
                {tab === "signin" ? "Signing in..." : "Creating account..."}
              </span>
            ) : tab === "signin" ? "Sign In →" : "Create Account →"}
          </button>

          {/* Switch tab hint */}
          <p className="hint-text">
            {tab === "signin" ? (
              <>Don't have an account?{" "}
                <span onClick={() => switchTab("signup")}>Sign up free</span>
              </>
            ) : (
              <>Already have an account?{" "}
                <span onClick={() => switchTab("signin")}>Sign in</span>
              </>
            )}
          </p>

          {/* Default credentials hint — only on sign in
          {tab === "signin" && (
            <div className="default-creds">
              Default credentials<br/>
              <strong style={{ color: "rgba(0,198,255,0.7)" }}>admin</strong> · <strong style={{ color: "rgba(0,198,255,0.7)" }}>123456</strong>
            </div>
          )} */}


        </GlassCard>
      </div>
    </div>
  );
}