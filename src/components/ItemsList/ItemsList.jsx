import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./ItemsList.module.css";
import { request, clearTokens } from "../../api/client";

export default function ItemsList() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sort, setSort] = useState("name");
  const [dir, setDir] = useState("asc");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await request("/items", {
          params: { q, page, limit, sort, dir },
        });
        if (!cancelled) setData(res);
      } catch (e) {
        if (!cancelled) setError(e?.message || "Ошибка загрузки");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, page, limit, sort, dir]);

  const items = Array.isArray(data?.items) ? data.items : [];
  const total = typeof data?.total === "number" ? data.total : null;
  const canPrev = page > 1;
  const canNext = total != null ? page * limit < total : items.length >= limit;

  function onSort(field) {
    setSort(field);
    setPage(1);
  }
  function toggleDir() {
    setDir((d) => (d === "asc" ? "desc" : "asc"));
    setPage(1);
  }
  function onLogout() {
    clearTokens();
    navigate("/login", { replace: true });
  }

  return (
    <div className={styles.wrap}>
      <h1 className={styles.heading}>Список товаров</h1>
      <div className={styles.controls}>
        <input
          className={styles.input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Поиск..."
        />
        <select
          className={styles.select}
          value={limit}
          onChange={(e) => {
            setLimit(Number(e.target.value));
            setPage(1);
          }}
        >
          {[10, 20, 50].map((n) => (
            <option key={n} value={n}>
              {n} / стр
            </option>
          ))}
        </select>
        <button type="button" onClick={toggleDir} className={styles.button}>
          Dir: {dir.toUpperCase()}
        </button>
        <div className={styles.total}>
          {total != null ? `Всего: ${total}` : ""}
        </div>
        <button type="button" onClick={onLogout} className={styles.button}>
          Выйти
        </button>
      </div>

      {loading && <div className={styles.info}>Загрузка...</div>}
      {error && <div className={styles.error}>{error}</div>}
      {!loading && !error && items.length === 0 && (
        <div className={styles.info}>Ничего не найдено</div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <Th label="SKU" field="sku" sort={sort} onSort={onSort} />
                <Th label="Name" field="name" sort={sort} onSort={onSort} />
                <Th label="Qty" field="qty" sort={sort} onSort={onSort} />
                <Th
                  label="Location"
                  field="location"
                  sort={sort}
                  onSort={onSort}
                />
                <th className={styles.th}>Детали</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => {
                const itemId = it.id ?? it.sku;
                return (
                  <tr key={idx}>
                    <td className={styles.td}>{it.sku}</td>
                    <td className={styles.td}>{it.name}</td>
                    <td className={styles.td}>{it.qty}</td>
                    <td className={styles.td}>{it.location}</td>
                    <td className={styles.td}>
                      {itemId ? (
                        <Link
                          className={styles.link}
                          to={`/items/${encodeURIComponent(itemId)}`}
                        >
                          Детали
                        </Link>
                      ) : (
                        <span style={{ color: "#888" }}>Нет ID</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className={styles.pager}>
        <button
          disabled={!canPrev}
          onClick={() => setPage(page - 1)}
          className={styles.button}
        >
          Назад
        </button>
        <button
          disabled={!canNext}
          onClick={() => setPage(page + 1)}
          className={styles.button}
        >
          Вперёд
        </button>
      </div>
    </div>
  );
}

function Th({ label, field, sort, onSort }) {
  const is = sort === field;
  return (
    <th className={styles.th}>
      <button
        onClick={() => onSort(field)}
        className={`${styles.sortBtn} ${is ? styles.activeSort : ""}`}
      >
        {label}
      </button>
    </th>
  );
}
