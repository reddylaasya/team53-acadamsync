// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'faculty', department: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.logo}>Academ<span style={styles.logoMuted}>Sync</span></h1>
          <p style={styles.subtitle}>Create your account</p>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input value={form.name} onChange={set('name')} placeholder="Dr. Jane Smith" required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>University Email</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="jane@university.edu" required />
          </div>
          <div style={styles.grid2}>
            <div style={styles.field}>
              <label style={styles.label}>Department</label>
              <input value={form.department} onChange={set('department')} placeholder="Computer Science" />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Role</label>
              <select value={form.role} onChange={set('role')}>
                <option value="faculty">Faculty</option>
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" required minLength="6" />
          </div>
          {error && <div style={styles.error}>{error}</div>}
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' },
  card: { background: 'var(--bg2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border2)', padding: '40px', width: '100%', maxWidth: '440px', boxShadow: 'var(--shadow-lg)' },
  header: { textAlign: 'center', marginBottom: '28px' },
  logo: { fontFamily: 'var(--font-display)', fontSize: '30px', fontWeight: '600', color: 'var(--accent)', letterSpacing: '-1px' },
  logoMuted: { color: 'var(--ink2)', fontWeight: '400' },
  subtitle: { color: 'var(--ink3)', fontSize: '14px', marginTop: '4px' },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  field: { display: 'flex', flexDirection: 'column', gap: '5px' },
  label: { fontSize: '12px', fontWeight: '500', color: 'var(--ink3)' },
  error: { padding: '10px 14px', background: 'var(--coral-light)', color: 'var(--coral)', borderRadius: 'var(--radius-sm)', fontSize: '13px' },
  btn: { padding: '11px', background: 'var(--accent)', color: '#fff', borderRadius: 'var(--radius)', fontSize: '14px', fontWeight: '500', border: 'none', cursor: 'pointer', marginTop: '4px' },
  footer: { textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--ink3)' },
  link: { color: 'var(--accent)', textDecoration: 'none', fontWeight: '500' },
};
