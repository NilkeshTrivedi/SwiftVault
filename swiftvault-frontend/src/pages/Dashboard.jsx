import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAccounts, openAccount, deposit, withdraw, getMiniStatement } from '../api/api';
import { Plus, TrendingUp, TrendingDown, ArrowLeftRight, CreditCard, Wallet, ChevronRight } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { user }                    = useAuth();
  const [accounts, setAccounts]     = useState([]);
  const [selected, setSelected]     = useState(null);
  const [txns, setTxns]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(null);
  const [form, setForm]             = useState({});
  const [msg, setMsg]               = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const res  = await getAccounts();
      const accs = res.data.data || [];
      setAccounts(accs);
      if (accs.length > 0) {
        const first = accs[0];
        setSelected(first);
        const txnRes = await getMiniStatement(first.accountNumber);
        setTxns(txnRes.data.data || []);
      }
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const selectAccount = async (acc) => {
    setSelected(acc);
    try {
      const res = await getMiniStatement(acc.accountNumber);
      setTxns(res.data.data || []);
    } catch {}
  };

  const openModal = (type) => {
    setForm({ type: 'SAVINGS', initialDeposit: '', amount: '', description: '', transactionPin: '' });
    setMsg({ type: '', text: '' });
    setModal(type);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setMsg({ type: '', text: '' });
    try {
      if (modal === 'open') {
        await openAccount({ type: form.type, initialDeposit: parseFloat(form.initialDeposit) });
        setMsg({ type: 'success', text: 'Account opened successfully!' });
      } else if (modal === 'deposit') {
        await deposit({ accountNumber: selected.accountNumber, amount: parseFloat(form.amount), description: form.description });
        setMsg({ type: 'success', text: `Deposited ${fmt(form.amount)} successfully!` });
      } else if (modal === 'withdraw') {
        await withdraw({ accountNumber: selected.accountNumber, amount: parseFloat(form.amount), transactionPin: form.transactionPin, description: form.description });
        setMsg({ type: 'success', text: `Withdrawn ${fmt(form.amount)} successfully!` });
      }
      await load();
      setTimeout(() => setModal(null), 1400);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Something went wrong.' });
    } finally { setSubmitting(false); }
  };

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);

  // Fix: determine credit/debit based on account number
  const isCreditTxn = (t) => {
    if (t.type === 'DEPOSIT') return true;
    if (t.type === 'WITHDRAW') return false;
    if (t.type === 'TRANSFER') return t.toAccount === selected?.accountNumber;
    return false;
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', color: 'var(--gray-900)', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
          {getGreeting()}, {user?.fullName?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--gray-500)', marginTop: '4px', fontSize: '0.9rem' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Total Balance Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1a56db 0%, #0d2d7a 100%)',
        borderRadius: 'var(--radius-xl)',
        padding: '32px 36px',
        marginBottom: '24px',
        position: 'relative',
        overflow: 'hidden',
        color: 'white',
      }}>
        <div style={{ position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', top: '-120px', right: '-60px' }} />
        <div style={{ position: 'absolute', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)', bottom: '-80px', right: '200px' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.65, marginBottom: '8px' }}>
            Total Portfolio Balance
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', letterSpacing: '-0.04em', lineHeight: 1, marginBottom: '20px' }}>
            {fmt(totalBalance)}
          </div>
          <div style={{ display: 'flex', gap: '32px' }}>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '2px' }}>Accounts</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{accounts.length}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '2px' }}>Active</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{accounts.filter(a => a.status === 'ACTIVE').length}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '2px' }}>PIN Status</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{user?.hasTransactionPin ? '✓ Set' : '✗ Not set'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Accounts Row */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', letterSpacing: '-0.02em', color: 'var(--gray-900)' }}>My Accounts</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => openModal('open')}>
            <Plus size={14} /> New Account
          </button>
        </div>
        <div className="accounts-grid">
          {accounts.map(acc => (
            <div
              key={acc.accountNumber}
              className={`account-card ${acc.status === 'FROZEN' ? 'frozen' : acc.type?.toLowerCase()}`}
              onClick={() => selectAccount(acc)}
              style={{
                outline: selected?.accountNumber === acc.accountNumber ? '3px solid rgba(255,255,255,0.6)' : '3px solid transparent',
                outlineOffset: '2px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div className="account-card-type">{acc.type} Account</div>
                <div className="account-card-status">{acc.status}</div>
              </div>
              <div className="account-card-balance">{fmt(acc.balance)}</div>
              <div className="account-card-number" style={{ marginTop: '8px' }}>{acc.accountNumber}</div>
              {acc.nickname && (
                <div style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '4px' }}>{acc.nickname}</div>
              )}
            </div>
          ))}
          <button className="add-account-card" onClick={() => openModal('open')}>
            <Plus size={22} />
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Open Account</span>
          </button>
        </div>
      </div>

      {/* Bottom Grid */}
      {selected && (
        <div className="grid-2">
          {/* Quick Actions */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <div className="card-title">Quick Actions</div>
              <span style={{ fontSize: '0.78rem', color: 'var(--gray-400)', fontFamily: 'monospace' }}>{selected.accountNumber}</span>
            </div>
            <div className="card-subtitle">Balance: {fmt(selected.balance)}</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="btn btn-success btn-full" onClick={() => openModal('deposit')} style={{ justifyContent: 'flex-start', gap: '12px', padding: '13px 16px' }}>
                <div style={{ width: '32px', height: '32px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TrendingUp size={16} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.875rem' }}>Deposit Money</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8, fontWeight: 400 }}>Add funds to this account</div>
                </div>
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.7 }} />
              </button>

              <button
                className="btn btn-full"
                onClick={() => openModal('withdraw')}
                disabled={!user?.hasTransactionPin}
                style={{ justifyContent: 'flex-start', gap: '12px', padding: '13px 16px', background: '#fff0f0', color: 'var(--danger)', border: '1px solid #ffd6d6' }}
              >
                <div style={{ width: '32px', height: '32px', background: 'rgba(229,62,62,0.1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TrendingDown size={16} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.875rem' }}>Withdraw Money</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8, fontWeight: 400 }}>
                    {user?.hasTransactionPin ? `Daily limit: ${fmt(selected.remainingDailyLimit || 50000)} left` : 'Set PIN in Profile first'}
                  </div>
                </div>
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.7 }} />
              </button>

              <button
                className="btn btn-full"
                onClick={() => window.location.href = '/transfer'}
                style={{ justifyContent: 'flex-start', gap: '12px', padding: '13px 16px', background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid rgba(26,86,219,0.15)' }}
              >
                <div style={{ width: '32px', height: '32px', background: 'rgba(26,86,219,0.1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ArrowLeftRight size={16} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.875rem' }}>Transfer Funds</div>
                  <div style={{ fontSize: '0.72rem', opacity: 0.8, fontWeight: 400 }}>Send to another account</div>
                </div>
                <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.7 }} />
              </button>
            </div>
          </div>

          {/* Recent Transactions — FIXED credit/debit logic */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <div className="card-title">Recent Transactions</div>
              <a href="/transactions" style={{ fontSize: '0.8rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>View all →</a>
            </div>
            <div className="card-subtitle">Last 5 on {selected.accountNumber}</div>

            {txns.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📭</div>
                <p>No transactions yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {txns.map((t, i) => {
                  const credit = isCreditTxn(t);
                  const color  = credit ? 'var(--success)' : 'var(--danger)';
                  const bg     = credit ? 'var(--success-light)' : 'var(--danger-light)';
                  const icon   = t.type === 'DEPOSIT' ? '↓' : t.type === 'WITHDRAW' ? '↑' : '↔';
                  return (
                    <div key={t.transactionId} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '12px 0',
                      borderBottom: i < txns.length - 1 ? '1px solid var(--gray-100)' : 'none',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '38px', height: '38px', borderRadius: '50%',
                          background: bg, color: color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: '1rem', flexShrink: 0,
                        }}>{icon}</div>
                        <div>
                          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-800)' }}>
                            {t.description || t.type}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                            {new Date(t.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            {' · '}
                            {new Date(t.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color, flexShrink: 0 }}>
                        {credit ? '+' : '−'}{fmt(t.amount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">
              {modal === 'open' ? 'Open New Account' : modal === 'deposit' ? 'Deposit Money' : 'Withdraw Money'}
            </div>
            <div className="modal-subtitle">
              {modal === 'open' ? 'Choose your account type and initial deposit'
                : modal === 'deposit' ? `Adding funds to ${selected?.accountNumber}`
                : `Withdrawing from ${selected?.accountNumber} · Balance: ${fmt(selected?.balance)}`}
            </div>

            {msg.text && (
              <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>{msg.text}</div>
            )}

            <form onSubmit={handleSubmit}>
              {modal === 'open' && (<>
                <div className="form-group">
                  <label className="form-label">Account Type</label>
                  <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    <option value="SAVINGS">Savings — 4% interest · Min ₹1,000</option>
                    <option value="CHECKING">Checking — No minimum balance</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Deposit (₹)</label>
                  <input className="form-input" type="number" placeholder="Minimum ₹1,000 for Savings"
                    value={form.initialDeposit} onChange={e => setForm({ ...form, initialDeposit: e.target.value })} required min="0" />
                </div>
              </>)}

              {(modal === 'deposit' || modal === 'withdraw') && (<>
                <div className="form-group">
                  <label className="form-label">Amount (₹)</label>
                  <input className="form-input" type="number" placeholder="Enter amount" min="1"
                    value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
                  <input className="form-input" type="text" placeholder="e.g. Salary, Rent, ATM"
                    value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
              </>)}

              {modal === 'withdraw' && (
                <div className="form-group">
                  <label className="form-label">Transaction PIN</label>
                  <input className="form-input" type="password" placeholder="4-digit PIN" maxLength={4}
                    value={form.transactionPin} onChange={e => setForm({ ...form, transactionPin: e.target.value })} required />
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className={`btn ${modal === 'withdraw' ? 'btn-danger' : 'btn-primary'}`} disabled={submitting} style={{ flex: 1 }}>
                  {submitting ? 'Processing...' : modal === 'open' ? 'Open Account' : modal === 'deposit' ? 'Deposit' : 'Withdraw'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}