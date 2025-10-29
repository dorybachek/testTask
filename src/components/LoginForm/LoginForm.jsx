import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./LoginForm.module.css";
import { apiLogin, getAccessToken, clearTokens } from "../../api/client";

export default function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("Password123!");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  async function onLogin(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      await apiLogin(email, password);
      setMessage("Успешный вход. Токен сохранён.");
      navigate("/items", { replace: true });
    } catch (err) {
      setError(err?.message || "Ошибка входа");
    } finally {
      setLoading(false);
    }
  }

  function onLogout() {
    clearTokens();
    setMessage("Вы вышли. Токены очищены.");
    setError(null);
  }

  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Вход в систему</h1>
      <p className={styles.muted}>Введите email и пароль для входа.</p>
      <form onSubmit={onLogin} className={styles.form}>
        <label className={styles.label}>
          <span>Email</span>
          <input
            className={styles.input}
            type="email"
            placeholder="Введите email"
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className={styles.label}>
          <span>Пароль</span>
          <input
            className={styles.input}
            type="password"
            placeholder="Введите пароль"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <div className={styles.row}>
          <button type="submit" disabled={loading} className={styles.button}>
            {loading ? "Вход..." : "Войти"}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className={styles.secondaryBtn}
          >
            Выйти
          </button>
        </div>
      </form>
      {error && <div className={styles.error}>{error}</div>}
      {message && <div className={styles.info}>{message}</div>}
      {console.log(`Access token : ${getAccessToken()}`)}
    </div>
  );
}
