import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/");
    } catch {
      setError("ელფოსტა ან პაროლი არასწორია, ან ეს არ არის ადმინის ანგარიში");
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login__card" onSubmit={handleSubmit}>
        <div className="admin-brand">
          <img src="/assets/logo.svg" alt="EduCity" onError={(e) => { e.currentTarget.style.display = "none"; }} />
          <strong>EduCity Admin</strong>
        </div>
        <label>
          ელ. ფოსტა
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          პაროლი
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="admin-error">{error}</p>}
        <button type="submit">შესვლა</button>
      </form>
    </div>
  );
}
