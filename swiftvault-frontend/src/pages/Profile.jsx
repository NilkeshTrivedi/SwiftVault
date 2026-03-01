import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { changePassword, setPin } from '../api/api';
import { User, Lock, Key } from 'lucide-react';

export default function Profile() {
  const { user, loginUser } = useAuth();
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [pinForm, setPinForm] = useState({ pin: '', confirmPin: '' });
  const [pwdMsg, setPwdMsg]   = useState({ type: '', text: '' });
  const [pinMsg, setPinMsg]   = useState({ type: '', text: '' });
  const [pwdLoad, setPwdLoad] = useState(false);
  const [pinLoad, setPinLoad] = useState(false);

  const handlePwd = async (e) => {
    e.preventDefault();
    setPwdLoad(true); setPwdMsg({ type: '', text: '' });
    try {
      await changePassword(pwdForm);
      setPwdMsg({ type: 'success', text: 'Password changed successfully!' });
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwdMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' });
    } finally { setPwdLoad(false); }
  };

  const handlePin = async (e) => {
    e.preventDefault();
    if (pinForm.pin !== pinForm.confirmPin) {
      setPinMsg({ type: 'error', text: 'PINs do not match.' }); return;
    }
    setPinLoad(true); setPinMsg({ type: '', text: '' });
    try {
      await setPin(pinForm);
      setPinMsg({ type: 'success', text: 'Transaction PIN set successfully!' });
      setPinForm({ pin: '', confirmPin: '' });
      // Update local user state
      const updated = { ...user, hasTransactionPin: true };
      loginUser(updated);
    } catch (err) {
      setPinMsg({ type: 'error', text: err.response?.data?.message || 'Failed to set PIN.' });
    } finally { setPinLoad(false); }
  };

  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>My Profile</h1>
          <p>Manage your account settings and security</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Profile Card */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: 'var(--primary-light)', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)'
              }}>{initials}</div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--gray-900)' }}>{user?.fullName}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--gray-500)' }}>{user?.email}</div>
                <span className={`badge ${user?.role === 'ADMIN' ? 'badge-blue' : 'badge-success'}`} style={{ marginTop: '6px' }}>
                  {user?.role}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { icon: <User size={14} />, label: 'Full Name', value: user?.fullName },
                { icon: <Lock size={14} />, label: 'Email', value: user?.email },
                { icon: <Key size={14} />,  label: 'Transaction PIN', value: user?.hasTransactionPin ? '●●●● Set' : 'Not set yet' },
              ].map(({ icon, label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--gray-100)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--gray-500)', fontSize: '0.85rem' }}>
                    {icon}{label}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem', color: user?.hasTransactionPin && label === 'Transaction PIN' ? 'var(--success)' : !user?.hasTransactionPin && label === 'Transaction PIN' ? 'var(--warning)' : 'var(--gray-800)' }}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Set PIN */}
          <div className="card">
            <div className="card-title">
              {user?.hasTransactionPin ? 'Update Transaction PIN' : 'Set Transaction PIN'}
            </div>
            <div className="card-subtitle">Required for withdrawals and transfers</div>

            {pinMsg.text && <div className={`alert alert-${pinMsg.type === 'error' ? 'error' : 'success'}`}>{pinMsg.text}</div>}

            <form onSubmit={handlePin}>
              <div className="form-group">
                <label className="form-label">New PIN (4 digits)</label>
                <input className="form-input" type="password" placeholder="••••" maxLength={4}
                  value={pinForm.pin} onChange={e => setPinForm({ ...pinForm, pin: e.target.value })} required pattern="[0-9]{4}" />
              </div>
              <div className="form-group">
                <label className="form-label">Confirm PIN</label>
                <input className="form-input" type="password" placeholder="••••" maxLength={4}
                  value={pinForm.confirmPin} onChange={e => setPinForm({ ...pinForm, confirmPin: e.target.value })} required />
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={pinLoad}>
                {pinLoad ? 'Saving...' : user?.hasTransactionPin ? 'Update PIN' : 'Set PIN'}
              </button>
            </form>
          </div>
        </div>

        {/* Change Password */}
        <div className="card">
          <div className="card-title">Change Password</div>
          <div className="card-subtitle">Use a strong password with at least 6 characters</div>

          {pwdMsg.text && <div className={`alert alert-${pwdMsg.type === 'error' ? 'error' : 'success'}`}>{pwdMsg.text}</div>}

          <form onSubmit={handlePwd}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input className="form-input" type="password" placeholder="Enter current password"
                value={pwdForm.currentPassword} onChange={e => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input className="form-input" type="password" placeholder="Min 6 characters"
                value={pwdForm.newPassword} onChange={e => setPwdForm({ ...pwdForm, newPassword: e.target.value })} required minLength={6} />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={pwdLoad}>
              {pwdLoad ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <div style={{ marginTop: '24px', padding: '16px', background: 'var(--gray-50)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--gray-500)' }}>
            <strong style={{ color: 'var(--gray-700)', display: 'block', marginBottom: '8px' }}>Password tips</strong>
            <ul style={{ paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Use at least 6 characters</li>
              <li>Mix letters, numbers and symbols</li>
              <li>Don't reuse passwords from other sites</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}