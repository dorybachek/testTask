const API_BASE = import.meta.env.VITE_API_BASE;

let accessToken = localStorage.getItem("accessToken") || null;
let refreshToken = localStorage.getItem("refreshToken") || null;

export function getAccessToken() {
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token || null;
  if (token) {
    localStorage.setItem("accessToken", token);
  } else {
    localStorage.removeItem("accessToken");
  }
}

export function clearAccessToken() {
  setAccessToken(null);
}

export function getRefreshToken() {
  return refreshToken;
}

export function setRefreshToken(token) {
  refreshToken = token || null;
  if (token) {
    localStorage.setItem("refreshToken", token);
  } else {
    localStorage.removeItem("refreshToken");
  }
}

export function clearTokens() {
  setAccessToken(null);
  setRefreshToken(null);
}

function buildUrl(path, params) {
  const url = new URL(path, API_BASE);
  if (params) {
    const keys = Object.keys(params);
    for (let i = 0; i < keys.length; i += 1) {
      const key = keys[i];
      const value = params[key];
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

// Универсальный запрос к API
export async function request(path, options) {
  const opts = options || {};
  const method = opts.method || "GET";
  const params = opts.params || null;
  const body = opts.body || null;
  const headers = opts.headers || {};
  const signal = opts.signal;

  const url = buildUrl(path, params);

  // Добавляем заголовки при необходимости
  if (body && headers["Content-Type"] === undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers["Authorization"] = "Bearer " + accessToken;
  }

  // Первый запрос
  let res = await fetch(url, {
    method: method,
    headers: headers,
    signal: signal,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Если пришёл 401 и у нас есть refreshToken —
  // пытаемся обновить accessToken и повторяем запрос ровно один раз.
  if (res.status === 401 && refreshToken) {
    try {
      await refreshAccessToken();
      // Собираем заголовки заново, добавляя свежий accessToken
      const retryHeaders = {};
      const hKeys = Object.keys(headers);
      for (let i = 0; i < hKeys.length; i += 1) {
        const k = hKeys[i];
        retryHeaders[k] = headers[k];
      }
      if (accessToken) {
        retryHeaders["Authorization"] = "Bearer " + accessToken;
      }
      res = await fetch(url, {
        method: method,
        headers: retryHeaders,
        signal: signal,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch {
      // Рефреш не удался — чистим сессию и отдаём понятную ошибку
      clearTokens();
      const err = new Error("Сессия истекла. Войдите снова.");
      err.status = 401;
      throw err;
    }
  }

  // Пытаемся разобрать ответ
  const contentType = res.headers.get("content-type") || "";
  let data;
  if (contentType.indexOf("application/json") !== -1) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const message =
      (data && data.message) ||
      (typeof data === "string" ? data : "Ошибка " + res.status);
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function apiLogin(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: { email: email, password: password },
  }).then(function (data) {
    if (data && data.access_token) setAccessToken(data.access_token);
    if (data && data.refresh_token) setRefreshToken(data.refresh_token);
    return data;
  });
}

export function apiGetItems(params) {
  return request("/items", { params: params });
}

export function apiGetItemById(id) {
  if (!id) throw new Error("Не указан id товара");
  return request("/items/" + encodeURIComponent(id));
}

async function refreshAccessToken() {
  if (!refreshToken) throw new Error("Нет refreshToken");
  const res = await fetch(API_BASE + "/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  const contentType = res.headers.get("content-type") || "";
  let data;
  if (contentType.indexOf("application/json") !== -1) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  } else {
    data = await res.text();
  }
  if (!res.ok) {
    const message =
      (data && data.message) ||
      (typeof data === "string" ? data : "Не удалось обновить токен");
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  if (!data || !data.access_token) {
    throw new Error("Сервер не вернул новый access_token");
  }
  setAccessToken(data.access_token);
  if (data.refresh_token) setRefreshToken(data.refresh_token);
  return data.access_token;
}
