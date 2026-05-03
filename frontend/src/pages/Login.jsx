// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: 'password123' });

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>Academ<span style={styles.logoMuted}>Sync</span></h1>
          <p style={styles.subtitle}>Academic Calendar & Meeting System</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@university.edu"
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={styles.demos}>
          <p style={styles.demoLabel}>Demo accounts</p>
          <div style={styles.demoRow}>
            <button style={styles.demoBtn} onClick={() => fillDemo('ananya@university.edu')}>
              <span style={styles.demoAvatar}>AS</span>
              <span>Dr. Ananya Sharma</span>
              <span style={styles.demoRole}>Faculty</span>
            </button>
            <button style={styles.demoBtn} onClick={() => fillDemo('rajesh@university.edu')}>
              <span style={{ ...styles.demoAvatar, background: '#d4f0e5', color: '#1d9e75' }}>RM</span>
              <span>Prof. Rajesh Mehta</span>
              <span style={styles.demoRole}>Faculty</span>
            </button>
            <button style={styles.demoBtn} onClick={() => fillDemo('ravi@university.edu')}>
              <span style={{ ...styles.demoAvatar, background: '#faeeda', color: '#ba7517' }}>RK</span>
              <span>Ravi Kumar</span>
              <span style={styles.demoRole}>Student</span>
            </button>
          </div>
        </div>

        <p style={styles.footer}>
          New user? <Link to="/register" style={styles.link}>Create account</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    background: 'var(--bg2)',
    borderRadius: 'var(--radius-xl)',
    border: '1px solid var(--border2)',
    padding: '40px',
    width: '100%',
    maxWidth: '440px',
    boxShadow: 'var(--shadow-lg)',
  },
  header: { textAlign: 'center', marginBottom: '32px' },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: '32px',
    fontWeight: '600',
    color: 'var(--accent)',
    letterSpacing: '-1px',
  },
  logoMuted: { color: 'var(--ink2)', fontWeight: '400' },
  subtitle: { color: 'var(--ink3)', fontSize: '14px', marginTop: '6px' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '12px', fontWeight: '500', color: 'var(--ink3)', letterSpacing: '0.3px' },
  error: {
    padding: '10px 14px',
    background: 'var(--coral-light)',
    color: 'var(--coral)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
  },
  btn: {
    padding: '11px',
    background: 'var(--accent)',
    color: '#fff',
    borderRadius: 'var(--radius)',
    fontSize: '14px',
    fontWeight: '500',
    border: 'none',
    cursor: 'pointer',
    transition: 'opacity 0.15s',
    marginTop: '4px',
  },
  demos: {
    marginTop: '28px',
    padding: '16px',
    background: 'var(--bg3)',
    borderRadius: 'var(--radius)',
  },
  demoLabel: { fontSize: '11px', fontWeight: '500', color: 'var(--ink3)', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  demoRow: { display: 'flex', flexDirection: 'column', gap: '6px' },
  demoBtn: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 10px', borderRadius: 'var(--radius-sm)',
    background: 'var(--bg2)', border: '1px solid var(--border)',
    cursor: 'pointer', transition: 'border-color 0.12s',
    fontSize: '13px', color: 'var(--ink)', textAlign: 'left',
  },
  demoAvatar: {
    width: '28px', height: '28px', borderRadius: '50%',
    background: 'var(--accent-light)', color: 'var(--accent)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '11px', fontWeight: '500', flexShrink: '0',
  },
  demoRole: {
    marginLeft: 'auto', fontSize: '11px', color: 'var(--ink3)',
    background: 'var(--bg3)', padding: '2px 8px', borderRadius: '10px',
  },
  footer: { textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--ink3)' },
  link: { color: 'var(--accent)', textDecoration: 'none', fontWeight: '500' },
};
