import axios from 'axios';

const TOKEN_KEY = 'civicpulse_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function notify(message, type = 'success') {
  if (typeof message !== 'string' || !message.trim()) return;

  window.dispatchEvent(
    new CustomEvent('civicpulse:toast', {
      detail: { message, type },
    })
  );
}

function shouldNotify(config) {
  const method = String(config?.method || 'get').toLowerCase();
  const url = config?.url || '';

  return (
    ['post', 'put', 'patch', 'delete'].includes(method) &&
    !url.includes('/duplicates/check') &&
    !url.includes('/auth/login') &&
    !url.includes('/auth/register')
  );
}

api.interceptors.request.use(config => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  response => {
    if (shouldNotify(response.config)) {
      const message = response.data?.message;

      if (typeof message === 'string') {
        notify(message, 'success');
      }
    }

    return response;
  },

  error => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    const isAuthCall =
      url.includes('/auth/login') ||
      url.includes('/auth/register');

    if (status === 401 && !isAuthCall) {
      setToken(null);

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    } else if (
      shouldNotify(error.config) &&
      error.code !== 'ERR_CANCELED'
    ) {
      notify(
        apiErrorMessage(error, 'Action failed. Please try again.'),
        'error'
      );
    }

    return Promise.reject(error);
  }
);

export function apiErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.'
) {
  const data = error?.response?.data;

  if (typeof data?.message === 'string') {
    return data.message;
  }

  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors.map(e => e.message).join('. ');
  }

  return fallback;
}

export default api;