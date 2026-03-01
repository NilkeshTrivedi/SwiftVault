import { useState, useEffect } from 'react';
import { getAccounts, getTransactions } from '../api/api';
import { Filter } from 'lucide-react';

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

const TYPE_COLORS = {
  DEPOSIT:  { bg: 'var(--success-light)', color: 'var(--success)', icon: '↓' },
  WITHDRAW: { bg: 'var(--danger-light)',  color: 'var(--danger)',  icon: '↑' },
  TRANSFER: { bg: 'var(--primary-light)', color: 'var(--primary)', icon: '↔' },
};

export default function Transactions() {
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState('');
  const [txns, setTxns]         = useState([]);
  const [filter, setFilter]     = useState('ALL');
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    getAccounts().then(r => {
      const accs = r.data.data || [];
      setAccounts(accs);
      if (accs.length > 0) { setSelected(accs[0].accountNumber); }
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    getTransactions(selected)
      .then(r => setTxns(r.data.data || []))
      .catch(() => setTxns([]))
      .finally(() => setLoading(false));
  }, [selected]);

  const filtered = filter === 'ALL' ? txns : txns.filter(t => t.type === filter);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Transaction History</h1>
          <p>View and filter all your transactions</p>
        </div>
      </div>

      {/* Controls */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={15} style={{ color: 'var(--gray-400)' }} />
            <select className="form-select" style={{ width: 'auto', padding: '8px 32px 8px 12px' }}
              value={selected} onChange={e => setSelected(e.target.value)}>
              {accounts.map(a => (
                <option key={a.accountNumber} value={a.accountNumber}>
                  {a.accountNumber} ({a.type})
                </option>
              ))}
            </select>
          </div>

          <div className="tabs" style={{ marginBottom: 0, flex: 1, maxWidth: '360px' }}>
            {['ALL', 'DEPOSIT', 'WITHDRAW', 'TRANSFER'].map(t => (
              <button key={t} className={`tab ${filter === t ? 'active' : ''}`} onClick={() => setFilter(t)}>
                {t}
              </button>
            ))}
          </div>

          <span style={{ marginLeft: 'auto', fontSize: '0.82rem', color: 'var(--gray-400)' }}>
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p>No transactions found</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Type</th>
                  <th>From / To</th>
                  <th>Date & Time</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(t => {
                  const c = TYPE_COLORS[t.type] || TYPE_COLORS.DEPOSIT;
                  const isCredit = t.type === 'DEPOSIT' || t.toAccount === selected;
                  return (
                    <tr key={t.transactionId}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: c.bg, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
                            {c.icon}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{t.description || t.type}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)', fontFamily: 'monospace' }}>{t.transactionId}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${t.type === 'DEPOSIT' ? 'badge-success' : t.type === 'WITHDRAW' ? 'badge-danger' : 'badge-blue'}`}>
                          {t.type}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--gray-500)', fontFamily: 'monospace' }}>
                        {t.type === 'TRANSFER'
                          ? `${t.fromAccount} → ${t.toAccount}`
                          : t.fromAccount}
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>
                        {new Date(t.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        <br />
                        <span style={{ fontSize: '0.75rem' }}>
                          {new Date(t.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={isCredit ? 'amount-credit' : 'amount-debit'}>
                          {isCredit ? '+' : '-'}{fmt(t.amount)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}