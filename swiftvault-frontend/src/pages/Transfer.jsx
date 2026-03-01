import { useState, useEffect } from 'react';
import { getAccounts, transfer } from '../api/api';
import { ArrowRight, Shield } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm]         = useState({ fromAccount: '', toAccount: '', toEmail: '', amount: '', description: '', transactionPin: '' });
  const [mode, setMode]         = useState('account'); // 'account' | 'email'
  const [msg, setMsg]           = useState({ type: '', text: '' });
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    getAccounts().then(r => {
      const accs = r.data.data || [];
      setAccounts(accs);
      if (accs.length > 0) setForm(f => ({ ...f, fromAccount: accs[0].accountNumber }));
    });
  }, []);

  const selectedAccount = accounts.find(a => a.accountNumber === form.fromAccount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: '', text: '' }); setLoading(true);
    try {
      const payload = {
        fromAccount: form.fromAccount,
        amount: parseFloat(form.amount),
        description: form.description,
        transactionPin: form.transactionPin,
      };
      if (mode === 'account') payload.toAccount = form.toAccount;
      else payload.toEmail = form.toEmail;

      await transfer(payload);
      setMsg({ type: 'success', text: `Transfer of ${fmt(form.amount)} was successful!` });
      setForm(f => ({ ...f, toAccount: '', toEmail: '', amount: '', description: '', transactionPin: '' }));

      // Refresh balances
      const res = await getAccounts();
      setAccounts(res.data.data || []);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Transfer failed.' });
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Transfer Money</h1>
          <p>Send funds to any SwiftVault account instantly</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Transfer Form */}
        <div className="card">
          <div className="card-title">New Transfer</div>
          <div className="card-subtitle">Funds transfer is instant and secure</div>

          {msg.text && (
            <div className={`alert alert-${msg.type === 'error' ? 'error' : 'success'}`}>
              {msg.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">From Account</label>
              <select className="form-select" value={form.fromAccount}
                onChange={e => setForm({ ...form, fromAccount: e.target.value })}>
                {accounts.filter(a => a.status === 'ACTIVE').map(a => (
                  <option key={a.accountNumber} value={a.accountNumber}>
                    {a.accountNumber} — {fmt(a.balance)} ({a.type})
                  </option>
                ))}
              </select>
            </div>

            {/* Mode toggle */}
            <div className="form-group">
              <label className="form-label">Transfer To</label>
              <div className="tabs" style={{ marginBottom: '12px' }}>
                <button type="button" className={`tab ${mode === 'account' ? 'active' : ''}`} onClick={() => setMode('account')}>
                  Account Number
                </button>
                <button type="button" className={`tab ${mode === 'email' ? 'active' : ''}`} onClick={() => setMode('email')}>
                  Email Address
                </button>
              </div>
              {mode === 'account' ? (
                <input className="form-input" type="text" placeholder="ACC-XXXXXXXX"
                  value={form.toAccount} onChange={e => setForm({ ...form, toAccount: e.target.value })} required />
              ) : (
                <input className="form-input" type="email" placeholder="recipient@example.com"
                  value={form.toEmail} onChange={e => setForm({ ...form, toEmail: e.target.value })} required />
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input className="form-input" type="number" placeholder="Enter amount" min="1"
                value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
            </div>

            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <input className="form-input" type="text" placeholder="e.g. Rent payment, Split bill"
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Shield size={13} /> Transaction PIN
              </label>
              <input className="form-input" type="password" placeholder="4-digit PIN" maxLength={4}
                value={form.transactionPin} onChange={e => setForm({ ...form, transactionPin: e.target.value })} required />
            </div>

            <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
              {loading ? 'Processing...' : <><ArrowRight size={16} /> Transfer Now</>}
            </button>
          </form>
        </div>

        {/* Account Info + Tips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {selectedAccount && (
            <div className="card">
              <div className="card-title">Source Account</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                {[
                  ['Account Number', selectedAccount.accountNumber],
                  ['Current Balance', fmt(selectedAccount.balance)],
                  ['Daily Limit Remaining', fmt(selectedAccount.remainingDailyLimit || 50000)],
                  ['Account Type', selectedAccount.type],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--gray-500)' }}>{label}</span>
                    <span style={{ fontWeight: 600, color: 'var(--gray-800)' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card" style={{ background: 'var(--primary-light)', border: '1px solid rgba(26,86,219,0.15)' }}>
            <div className="card-title" style={{ color: 'var(--primary)' }}>Transfer Guidelines</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
              {[
                'Transfers are instant and cannot be reversed',
                'Daily withdrawal limit: ₹50,000 per account',
                'Transaction PIN is required for security',
                'Recipient must have an active SwiftVault account',
                'SAVINGS minimum balance of ₹1,000 is maintained',
              ].map(tip => (
                <div key={tip} style={{ display: 'flex', gap: '8px', fontSize: '0.82rem', color: 'var(--primary)', alignItems: 'flex-start' }}>
                  <span style={{ marginTop: '2px', flexShrink: 0 }}>•</span>{tip}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}