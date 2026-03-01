import { useState, useEffect } from 'react';
import { getDashboard, getAllUsers, getAllAccounts, suspendUser, activateUser, freezeAccount, unfreezeAccount, closeAccount, applyInterest, applyFees, searchUsers } from '../api/api';
import { Users, CreditCard, TrendingUp, Wallet, Search, RefreshCw } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export default function AdminPanel() {
  const [tab, setTab]           = useState('dashboard');
  const [dashboard, setDash]    = useState(null);
  const [users, setUsers]       = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch]     = useState('');
  const [loading, setLoading]   = useState(false);
  const [msg, setMsg]           = useState({ type: '', text: '' });

  const showMsg = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg({ type: '', text: '' }), 3000); };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [d, u, a] = await Promise.all([getDashboard(), getAllUsers(), getAllAccounts()]);
      setDash(d.data.data);
      setUsers(u.data.data || []);
      setAccounts(a.data.data || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadDashboard(); }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) { loadDashboard(); return; }
    try {
      const res = await searchUsers(search);
      setUsers(res.data.data || []);
    } catch {}
  };

  const handleUserAction = async (action, userId) => {
    try {
      if (action === 'suspend') await suspendUser(userId);
      else await activateUser(userId);
      showMsg('success', `User ${action}d successfully`);
      const res = await getAllUsers();
      setUsers(res.data.data || []);
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Action failed');
    }
  };

  const handleAccountAction = async (action, accountNumber) => {
    try {
      if (action === 'freeze') await freezeAccount(accountNumber);
      else if (action === 'unfreeze') await unfreezeAccount(accountNumber);
      else await closeAccount(accountNumber);
      showMsg('success', `Account ${action}d successfully`);
      const res = await getAllAccounts();
      setAccounts(res.data.data || []);
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Action failed');
    }
  };

  const handleOperation = async (action) => {
    try {
      if (action === 'interest') await applyInterest();
      else await applyFees();
      showMsg('success', action === 'interest' ? 'Monthly interest applied to all SAVINGS accounts' : 'Low balance fees applied');
      loadDashboard();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Admin Panel</h1>
          <p>Bank management and operations</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={loadDashboard}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {msg.text && (
        <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`} style={{ marginBottom: '20px' }}>
          {msg.text}
        </div>
      )}

      {/* Tab Nav */}
      <div className="tabs" style={{ maxWidth: '500px' }}>
        {[['dashboard', 'Dashboard'], ['users', 'Users'], ['accounts', 'Accounts'], ['operations', 'Operations']].map(([key, label]) => (
          <button key={key} className={`tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {/* Dashboard Tab */}
      {tab === 'dashboard' && dashboard && (
        <div>
          <div className="stats-grid">
            <div className="stat-card blue">
              <div><div className="stat-label">Total Users</div><div className="stat-value">{dashboard.totalUsers}</div></div>
              <div className="stat-icon blue"><Users size={20} /></div>
            </div>
            <div className="stat-card green">
              <div><div className="stat-label">Active Users</div><div className="stat-value">{dashboard.activeUsers}</div></div>
              <div className="stat-icon green"><Users size={20} /></div>
            </div>
            <div className="stat-card amber">
              <div><div className="stat-label">Total Accounts</div><div className="stat-value">{dashboard.totalAccounts}</div></div>
              <div className="stat-icon amber"><CreditCard size={20} /></div>
            </div>
            <div className="stat-card blue">
              <div><div className="stat-label">Active Accounts</div><div className="stat-value">{dashboard.activeAccounts}</div></div>
              <div className="stat-icon blue"><CreditCard size={20} /></div>
            </div>
            <div className="stat-card green">
              <div><div className="stat-label">Total Transactions</div><div className="stat-value">{dashboard.totalTransactions}</div></div>
              <div className="stat-icon green"><TrendingUp size={20} /></div>
            </div>
            <div className="stat-card amber">
              <div><div className="stat-label">Bank Balance</div><div className="stat-value" style={{ fontSize: '1.3rem' }}>{fmt(dashboard.totalBankBalance)}</div></div>
              <div className="stat-icon amber"><Wallet size={20} /></div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '360px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input className="form-input" style={{ paddingLeft: '36px' }} placeholder="Search by name, email or ID..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-outline btn-sm" type="submit">Search</button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => { setSearch(''); loadDashboard(); }}>Clear</button>
          </form>

          <div className="card">
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>ID</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>PIN</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.userId}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{u.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{u.email}</div>
                      </td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--gray-500)' }}>{u.userId}</td>
                      <td style={{ fontSize: '0.82rem' }}>{u.phone}</td>
                      <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-blue' : 'badge-gray'}`}>{u.role}</span></td>
                      <td><span className={`badge ${u.hasTransactionPin ? 'badge-success' : 'badge-warning'}`}>{u.hasTransactionPin ? 'Set' : 'Not Set'}</span></td>
                      <td><span className={`badge ${u.status === 'ACTIVE' ? 'badge-success' : u.status === 'SUSPENDED' ? 'badge-danger' : 'badge-warning'}`}>{u.status}</span></td>
                      <td>
                        {u.role !== 'ADMIN' && (
                          u.status === 'ACTIVE'
                            ? <button className="btn btn-danger btn-sm" onClick={() => handleUserAction('suspend', u.userId)}>Suspend</button>
                            : <button className="btn btn-success btn-sm" onClick={() => handleUserAction('activate', u.userId)}>Activate</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Accounts Tab */}
      {tab === 'accounts' && (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Account Number</th>
                  <th>Owner</th>
                  <th>Type</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map(a => (
                  <tr key={a.accountNumber}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{a.accountNumber}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{a.userFullName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{a.userId}</div>
                    </td>
                    <td><span className={`badge ${a.type === 'SAVINGS' ? 'badge-blue' : 'badge-gray'}`}>{a.type}</span></td>
                    <td style={{ fontWeight: 700 }}>{fmt(a.balance)}</td>
                    <td><span className={`badge ${a.status === 'ACTIVE' ? 'badge-success' : a.status === 'FROZEN' ? 'badge-warning' : 'badge-danger'}`}>{a.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {a.status === 'ACTIVE' && (
                          <button className="btn btn-ghost btn-sm" onClick={() => handleAccountAction('freeze', a.accountNumber)}>Freeze</button>
                        )}
                        {a.status === 'FROZEN' && (
                          <button className="btn btn-success btn-sm" onClick={() => handleAccountAction('unfreeze', a.accountNumber)}>Unfreeze</button>
                        )}
                        {a.status !== 'CLOSED' && a.balance === 0 && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleAccountAction('close', a.accountNumber)}>Close</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Operations Tab */}
      {tab === 'operations' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <div className="card-title">Apply Monthly Interest</div>
            <div className="card-subtitle">Credits 4% annual interest (1/12 per month) to all active SAVINGS accounts</div>
            <div style={{ background: 'var(--success-light)', border: '1px solid rgba(13,158,110,0.2)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', fontSize: '0.82rem', color: 'var(--success)', marginBottom: '16px' }}>
              ✓ Only applies to SAVINGS accounts with ACTIVE status
            </div>
            <button className="btn btn-success btn-full" onClick={() => handleOperation('interest')}>
              Apply Interest to All SAVINGS
            </button>
          </div>

          <div className="card">
            <div className="card-title">Apply Low Balance Fees</div>
            <div className="card-subtitle">Deducts ₹100 fee from SAVINGS accounts below ₹1,000 minimum balance</div>
            <div style={{ background: 'var(--warning-light)', border: '1px solid rgba(217,119,6,0.2)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', fontSize: '0.82rem', color: 'var(--warning)', marginBottom: '16px' }}>
              ⚠️ Only accounts below ₹1,000 will be charged
            </div>
            <button className="btn btn-full" style={{ background: 'var(--warning)', color: 'white' }} onClick={() => handleOperation('fees')}>
              Apply Low Balance Fees
            </button>
          </div>
        </div>
      )}
    </div>
  );
}