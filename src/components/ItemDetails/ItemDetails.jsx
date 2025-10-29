import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import styles from "./ItemDetails.module.css";
import { request, clearTokens } from "../../api/client";

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await request(`/items/${id}`);
        setData(res);
      } catch (e) {
        setError(e?.message || "Ошибка загрузки");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  function formatValue(v) {
    if (v === null || v === undefined) return "";
    if (typeof v === "object") return JSON.stringify(v);
    return String(v);
  }

  function onLogout() {
    clearTokens();
    navigate("/login", { replace: true });
  }

  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Детали товара</h1>
      <div className={styles.topbar}>
        <Link className={styles.link} to="/items">
          ← Назад к списку
        </Link>
        <button type="button" onClick={onLogout} className={styles.button}>
          Выйти
        </button>
      </div>
      {loading && <div className={styles.info}>Загрузка...</div>}
      {error && <div className={styles.error}>{error}</div>}
      {!loading && !error && (
        <div className={styles.card}>
          <ul className={styles.kvList}>
            {Object.entries(data || {}).map(([k, v]) => (
              <li key={k} className={styles.kvItem}>
                <span className={styles.k}>{k}:</span>
                <span className={styles.v}>{formatValue(v)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
