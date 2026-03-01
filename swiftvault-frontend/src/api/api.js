import axios from 'axios';

const BASE_URL = '';

const api = axios.create({ baseURL: BASE_URL });

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If 401 received, token expired → logout
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const register = (data) => api.post('/api/auth/register', data);
export const login    = (data) => api.post('/api/auth/login', data);

// ─── User ────────────────────────────────────────────────────────────────────
export const getProfile      = ()     => api.get('/api/users/me');
export const changePassword  = (data) => api.put('/api/users/me/password', data);
export const setPin          = (data) => api.post('/api/users/me/pin', data);

// ─── Accounts ────────────────────────────────────────────────────────────────
export const getAccounts     = ()     => api.get('/api/accounts');
export const openAccount     = (data) => api.post('/api/accounts', data);
export const getAccount      = (num)  => api.get(`/api/accounts/${num}`);
export const deposit         = (data) => api.post('/api/accounts/deposit', data);
export const withdraw        = (data) => api.post('/api/accounts/withdraw', data);
export const transfer        = (data) => api.post('/api/accounts/transfer', data);
export const getTransactions = (num)  => api.get(`/api/accounts/${num}/transactions`);
export const getMiniStatement= (num)  => api.get(`/api/accounts/${num}/mini-statement`);

// ─── Admin ───────────────────────────────────────────────────────────────────
export const getDashboard    = ()     => api.get('/api/admin/dashboard');
export const getAllUsers      = ()     => api.get('/api/admin/users');
export const searchUsers     = (q)    => api.get(`/api/admin/users/search?q=${q}`);
export const suspendUser     = (id)   => api.put(`/api/admin/users/${id}/suspend`);
export const activateUser    = (id)   => api.put(`/api/admin/users/${id}/activate`);
export const getAllAccounts   = ()     => api.get('/api/admin/accounts');
export const freezeAccount   = (num)  => api.put(`/api/admin/accounts/${num}/freeze`);
export const unfreezeAccount = (num)  => api.put(`/api/admin/accounts/${num}/unfreeze`);
export const closeAccount    = (num)  => api.put(`/api/admin/accounts/${num}/close`);
export const applyInterest   = ()     => api.post('/api/admin/operations/apply-interest');
export const applyFees       = ()     => api.post('/api/admin/operations/apply-fees');