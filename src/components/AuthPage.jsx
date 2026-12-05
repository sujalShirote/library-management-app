import React, { useState } from 'react';
import {
  BookOpen,
  Eye,
  EyeOff,
  Sparkles,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Telecommunication',
  'Mechanical Engineering',
  'Civil Engineering',
  'AI & Data Science',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export default function AuthPage({ books, usersCount, onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoPass, setShowDemoPass] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sign In state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [year, setYear] = useState('1st Year');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const totalCopies = books.reduce((sum, b) => sum + Number(b.quantity || 0), 0);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccess('');
  }

  function fillDemoStudent() {
    setMode('signin');
    setError('');
    setLoginEmail('sujal123@wit.com');
    setLoginPassword('12345');
    setSuccess('Demo credentials filled! Click Sign In to enter the portal.');
  }

  async function handleSignInSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!loginEmail.trim() || !loginPassword) {
      setError('Please enter both your college email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSignIn(loginEmail.trim(), loginPassword);
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUpSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName.trim() || !signupEmail.trim() || !signupPassword) {
      setError('Please fill in your name, email, and password.');
      return;
    }
    if (signupPassword.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }
    if (signupPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSignUp({
        name: fullName.trim(),
        email: signupEmail.trim(),
        password: signupPassword,
        department,
        year,
      });
      if (!result.ok) {
        setError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <div className="auth-brand">
          <div className="brand-mark">
            <BookOpen size={22} />
          </div>
          <div>
            <strong style={{ fontSize: '1.15rem', display: 'block', lineHeight: 1.1 }}>
              Athenaeum
            </strong>
            <span style={{ fontSize: '0.78rem', opacity: 0.78 }}>
              WIT Campus Library Portal
            </span>
          </div>
        </div>

        <div className="auth-hero">
          <div className="auth-eyebrow">
            <Sparkles size={13} />
            First-Year Showcase Edition
          </div>
          <h1>Curated knowledge for curious minds.</h1>
          <p>
            Search textbooks with configurable fuzzy matching, reserve copies to your reading
            cart, track active loans, and manage the campus catalog backed by live JSON storage.
          </p>

          <div className="auth-stats-row">
            <div className="auth-stat-card">
              <strong>{books.length}</strong>
              <span>Catalog Titles</span>
            </div>
            <div className="auth-stat-card">
              <strong>{totalCopies}</strong>
              <span>Available Copies</span>
            </div>
            <div className="auth-stat-card">
              <strong>{usersCount}</strong>
              <span>Registered Students</span>
            </div>
          </div>
        </div>

        <div className="demo-creds-box">
          <div>
            <h3>
              <KeyRound size={15} /> Demo Student Account
            </h3>
            <div className="demo-creds-line">
              Email: <strong>sujal123@wit.com</strong>
            </div>
            <div className="demo-creds-line" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>
                Password: <strong>{showDemoPass ? '12345' : '•••••'}</strong>
              </span>
              <button
                type="button"
                onClick={() => setShowDemoPass((v) => !v)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#f6e3ba',
                  fontSize: '0.72rem',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                {showDemoPass ? 'Hide' : 'Reveal'}
              </button>
            </div>
          </div>
          <button type="button" className="btn btn-warm btn-sm" onClick={fillDemoStudent}>
            Use Demo Creds <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signin'}
              className={`auth-tab ${mode === 'signin' ? 'active' : ''}`}
              onClick={() => switchMode('signin')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign Up
            </button>
          </div>

          {mode === 'signin' ? (
            <>
              <h2 className="auth-card-title">Welcome back</h2>
              <p className="auth-card-subtitle">
                Sign in with your student email registered in{' '}
                <code className="mono">user_creds.json</code>.
              </p>

              {error && (
                <div className="alert alert-error" style={{ marginBottom: 14 }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="alert alert-success" style={{ marginBottom: 14 }}>
                  <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{success}</span>
                </div>
              )}

              <form className="auth-form" onSubmit={handleSignInSubmit}>
                <div className="field">
                  <label htmlFor="login-email">Student Email</label>
                  <input
                    id="login-email"
                    type="email"
                    className="input"
                    placeholder="sujal123@wit.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>

                <div className="field">
                  <label htmlFor="login-password">Password</label>
                  <div className="input-with-icon">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="input-icon-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ marginTop: 6, width: '100%' }}
                  disabled={submitting}
                >
                  {submitting ? 'Verifying...' : 'Sign In to Library'}
                </button>
              </form>

              <p
                style={{
                  marginTop: 18,
                  marginBottom: 0,
                  textAlign: 'center',
                  fontSize: '0.84rem',
                  color: 'var(--ink-secondary)',
                }}
              >
                New to campus?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-primary)',
                    fontWeight: 700,
                    padding: 0,
                  }}
                >
                  Create a student account
                </button>
              </p>
            </>
          ) : (
            <>
              <h2 className="auth-card-title">Student registration</h2>
              <p className="auth-card-subtitle">
                Your profile is saved directly to <code className="mono">user_creds.json</code>.
              </p>

              {error && (
                <div className="alert alert-error" style={{ marginBottom: 14 }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{error}</span>
                </div>
              )}

              <form className="auth-form" onSubmit={handleSignUpSubmit}>
                <div className="field">
                  <label htmlFor="signup-name">Full Name</label>
                  <input
                    id="signup-name"
                    type="text"
                    className="input"
                    placeholder="e.g. Sujal Sharma"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="signup-email">College Email</label>
                  <input
                    id="signup-email"
                    type="email"
                    className="input"
                    placeholder="you@wit.com"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                  />
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="signup-dept">Department</label>
                    <select
                      id="signup-dept"
                      className="select"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="signup-year">Academic Year</label>
                    <select
                      id="signup-year"
                      className="select"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="signup-password">Password</label>
                    <div className="input-with-icon">
                      <input
                        id="signup-password"
                        type={showPassword ? 'text' : 'password'}
                        className="input"
                        placeholder="Min 4 chars"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="input-icon-btn"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="signup-confirm">Confirm</label>
                    <input
                      id="signup-confirm"
                      type={showPassword ? 'text' : 'password'}
                      className="input"
                      placeholder="Repeat password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ marginTop: 6, width: '100%' }}
                  disabled={submitting}
                >
                  {submitting ? 'Creating Account...' : 'Create Account & Sign In'}
                </button>
              </form>

              <p
                style={{
                  marginTop: 18,
                  marginBottom: 0,
                  textAlign: 'center',
                  fontSize: '0.84rem',
                  color: 'var(--ink-secondary)',
                }}
              >
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent-primary)',
                    fontWeight: 700,
                    padding: 0,
                  }}
                >
                  Sign in here
                </button>
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
