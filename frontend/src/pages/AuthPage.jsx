import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, EnvelopeSimple, Eye, EyeSlash, LockSimple, User } from '@phosphor-icons/react';
import { useAuthStore } from '../store/useAuthStore';
import { Relay3DCanvas } from '../landing/components/Relay3DCanvas';
import { CornerBracketBox } from '../landing/components/MotionPrimitives';
import '../landing/landing.css';
import './AuthPage.css';

function AuthField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = true,
  icon,
  rightElement,
  autoComplete
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="lp-mono flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-zinc-400"
      >
        <span>{label}</span>
        {required && <span className="text-zinc-600">REQ</span>}
      </label>

      <div className="relative flex items-center">
        <span
          className="absolute left-3.5 text-zinc-500 pointer-events-none flex items-center"
          aria-hidden="true"
        >
          {icon}
        </span>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          autoComplete={
            autoComplete ||
            (type === 'password'
              ? 'current-password'
              : type === 'email'
                ? 'email'
                : 'off')
          }
          className="fa-input-cell w-full h-11 pl-10 pr-10 text-sm text-white"
        />
        {rightElement && (
          <div className="absolute right-2.5 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}

export function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { login, register, loading, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const switchMode = (nextMode) => (e) => {
    if (e) e.preventDefault();
    clearError();
    setSubmitted(false);
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setSubmitted(false);
    let success = false;

    if (mode === 'login') {
      success = await login(form.email.trim(), form.password.trim());
    } else {
      const fullName = `${form.firstName} ${form.lastName}`.trim();
      success = await register(fullName, form.email.trim(), form.password.trim());
    }

    if (success) {
      setSubmitted(true);
      setTimeout(() => navigate('/dashboard'), 600);
    }
  };

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPass((p) => !p)}
      aria-label={showPass ? 'Hide password' : 'Show password'}
      className="p-1.5 text-zinc-400 hover:text-white transition-colors"
    >
      {showPass ? <EyeSlash size={16} /> : <Eye size={16} />}
    </button>
  );

  const isLogin = mode === 'login';

  return (
    <div className="lp-root fa-auth-page flex flex-col">
      {/* Subtle architectural hairline grid backdrop */}
      <div
        className="fa-grid-backdrop fixed inset-0 pointer-events-none opacity-65"
        aria-hidden="true"
      />

      {/* Segmented Top Navigation Bar matching LandingNavbar */}
      <header className="relative z-20 bg-[#0D0D12]/90 backdrop-blur-md border-b border-white/[0.085]">
        <nav
          aria-label="Authentication navigation"
          className="h-14 grid grid-cols-[auto_1fr_auto] items-stretch"
        >
          <Link
            to="/"
            className="px-4 sm:px-6 border-r border-white/[0.085] flex items-center gap-3 hover:bg-white/[0.02] transition-colors"
          >
            <span className="cgpt-rainbow-border rounded-lg w-7 h-7 flex items-center justify-center shrink-0">
              <span className="cgpt-rainbow-border-inner rounded-[7px] flex items-center justify-center">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-1 h-2 bg-white rounded-full" />
                  <span className="w-1 h-2 bg-white rounded-full" />
                </span>
              </span>
            </span>
            <span className="text-sm font-medium tracking-tight text-white">
              FlowForge
            </span>
          </Link>

          <div className="hidden md:flex items-center justify-between px-6 text-[11px] lp-mono uppercase tracking-[0.18em] text-zinc-400">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              STUDIO ACCESS // {isLogin ? 'SIGN IN' : 'NEW WORKSPACE'}
            </span>
            <span className="text-zinc-500">
              LOCAL QWEN 1.7B + KAHN DAG + AES-256 VAULT
            </span>
          </div>

          <div className="md:hidden" />

          <div className="border-l border-white/[0.085] px-3 sm:px-5 flex items-center gap-3">
            <Link
              to="/"
              className="lp-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-zinc-300 hover:text-white inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/[0.12] hover:border-white/30 transition-colors"
            >
              <ArrowLeft size={12} />
              <span>HOME</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Main Architectural Split Workspace */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-[1160px] border border-white/[0.085] bg-[#0D0D12]/90 backdrop-blur-md grid grid-cols-1 lg:grid-cols-12">
          {/* Left Showcase Column: Live Three.js Prismatic Robot Mascot + Telemetry */}
          <div className="hidden lg:flex lg:col-span-6 border-r border-white/[0.085] flex-col justify-between relative min-h-[540px] overflow-hidden bg-[radial-gradient(circle_at_50%_46%,rgba(99,102,241,0.14),rgba(56,189,248,0.06)_38%,transparent_72%)]">
            {/* Top Architectural Metadata Row */}
            <div className="relative z-20 border-b border-white/[0.085]">
              <div className="px-6 py-3.5 flex items-center justify-between lp-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400 border-b border-white/[0.085]">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#00F0FF]" />
                  MODULE 00 // AUTH GATEWAY
                </span>
                <span className="text-zinc-500">PORT :11434 READY</span>
              </div>
              <div className="grid grid-cols-3 divide-x divide-white/[0.085] bg-[#0B0B10]/80 lp-mono text-[9px] uppercase tracking-[0.14em] text-zinc-400">
                <div className="px-3 py-2 flex items-center gap-1.5 truncate">
                  <span className="w-1 h-1 rounded-full bg-white/60 shrink-0" />
                  <span className="truncate">KAHN DAG RUNNER</span>
                </div>
                <div className="px-3 py-2 flex items-center gap-1.5 truncate">
                  <span className="w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                  <span className="truncate text-zinc-300">PDF VECTOR RAG</span>
                </div>
                <div className="px-3 py-2 flex items-center gap-1.5 truncate">
                  <span className="w-1 h-1 rounded-full bg-amber-300 shrink-0" />
                  <span className="truncate">AES-256 VAULT</span>
                </div>
              </div>
            </div>

            {/* Dedicated Open Stage for 3D Robot (Zero Text Overlap) */}
            <div className="relative flex-1 w-full min-h-[300px]">
              <div className="absolute inset-0">
                <Relay3DCanvas embedded />
              </div>
            </div>

            {/* Bottom Chamfered Rainbow-Bordered Title Overlay */}
            <div className="relative z-20 p-5 border-t border-white/[0.085] bg-[#0D0D12]/85 backdrop-blur-sm">
              <div className="text-[11px] lp-mono uppercase tracking-[0.22em] text-zinc-500 mb-2">
                {isLogin ? 'RESUME YOUR PIPELINES' : 'PROVISION LOCAL WORKSPACE'}
              </div>
              <h1 className="text-3xl font-medium tracking-[-0.03em] leading-tight text-white">
                {isLogin ? (
                  <>
                    Enter Your{' '}
                    <span className="cgpt-chamfer-box align-middle">
                      <span className="cgpt-chamfer-box-inner text-white">Agentic</span>
                    </span>{' '}
                    Studio
                  </>
                ) : (
                  <>
                    Launch{' '}
                    <span className="cgpt-chamfer-box align-middle">
                      <span className="cgpt-chamfer-box-inner text-white">Workflow AI</span>
                    </span>
                  </>
                )}
              </h1>
              <p className="mt-2.5 text-xs text-zinc-400 leading-relaxed max-w-md">
                {isLogin
                  ? 'Sign in to run visual Kahn DAG graphs, query local Qwen 1.7B Copilot, and manage encrypted SMTP & API credentials.'
                  : 'Create a local workspace to compose deterministic multi-node automations, PDF vector indexes, and sandboxed dispatches.'}
              </p>
            </div>
          </div>

          {/* Right Form Column: Architectural Auth Panel */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            {/* Prismatic Top Accent + Mode Tabs */}
            <div>
              <div className="cgpt-rainbow-border p-0 h-[2px] w-full" aria-hidden="true" />

              <div className="grid grid-cols-2 border-b border-white/[0.085]">
                <button
                  type="button"
                  onClick={switchMode('login')}
                  className={`py-4 px-5 lp-mono text-[11px] uppercase tracking-[0.2em] border-r border-white/[0.085] transition-colors flex items-center justify-center gap-2 ${
                    isLogin
                      ? 'bg-white/[0.05] text-white font-semibold'
                      : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.02]'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isLogin ? 'bg-[#38BDF8]' : 'bg-zinc-600'}`} />
                  01 // SIGN IN
                </button>
                <button
                  type="button"
                  onClick={switchMode('signup')}
                  className={`py-4 px-5 lp-mono text-[11px] uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2 ${
                    !isLogin
                      ? 'bg-white/[0.05] text-white font-semibold'
                      : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.02]'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${!isLogin ? 'bg-[#EC4899]' : 'bg-zinc-600'}`} />
                  02 // REGISTER
                </button>
              </div>
            </div>

            {/* Form Body */}
            <div className="p-6 sm:p-10 flex-1 flex flex-col justify-center">
              <CornerBracketBox active className="p-6 sm:p-8 bg-[#0B0B10]/90">
                <div className="mb-7">
                  <div className="lp-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500 mb-2">
                    {isLogin ? 'DEVELOPER CREDENTIALS' : 'WORKSPACE REGISTRATION'}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-white">
                    {isLogin ? 'Sign In to FlowForge OS' : 'Create Developer Account'}
                  </h2>
                  <p className="mt-1.5 text-xs text-zinc-400">
                    {isLogin
                      ? 'Authenticate to unlock your React Flow canvas and Secrets Vault.'
                      : 'Register a workspace account stored directly in your local MongoDB instance.'}
                  </p>
                </div>

                {submitted && (
                  <div
                    role="status"
                    className="mb-5 px-4 py-3 border border-emerald-400/40 bg-emerald-500/10 text-emerald-300 text-xs lp-mono uppercase tracking-[0.14em]"
                  >
                    {isLogin ? 'Login successful! Redirecting to Studio...' : 'Account created! Launching Studio...'}
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="mb-5 px-4 py-3 border border-red-400/40 bg-red-500/10 text-red-300 text-xs leading-relaxed"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {!isLogin && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <AuthField
                        id="auth-first-name"
                        label="First Name"
                        placeholder="Ada"
                        value={form.firstName}
                        onChange={set('firstName')}
                        icon={<User size={16} />}
                        autoComplete="given-name"
                      />
                      <AuthField
                        id="auth-last-name"
                        label="Last Name"
                        placeholder="Lovelace"
                        value={form.lastName}
                        onChange={set('lastName')}
                        icon={<User size={16} />}
                        autoComplete="family-name"
                      />
                    </div>
                  )}

                  <AuthField
                    id="auth-email"
                    label="Email Address"
                    type="email"
                    placeholder="dev@flowforge.local"
                    value={form.email}
                    onChange={set('email')}
                    icon={<EnvelopeSimple size={16} />}
                    autoComplete={isLogin ? 'username' : 'email'}
                  />

                  <AuthField
                    id="auth-password"
                    label="Password"
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={form.password}
                    onChange={set('password')}
                    icon={<LockSimple size={16} />}
                    rightElement={passwordToggle}
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                  />

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="fa-submit-cta w-full py-3.5 px-5 lp-mono text-[11px] uppercase tracking-[0.2em] text-white inline-flex items-center justify-center gap-2.5"
                    >
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                      </span>
                      <span>
                        {loading
                          ? isLogin
                            ? 'SIGNING IN...'
                            : 'CREATING ACCOUNT...'
                          : isLogin
                            ? 'SIGN IN TO STUDIO'
                            : 'CREATE DEVELOPER ACCOUNT'}
                      </span>
                    </button>
                  </div>
                </form>

                <div className="mt-6 pt-5 border-t border-white/[0.085] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
                  <span>
                    {isLogin ? "Don't have a workspace yet?" : 'Already registered?'}
                  </span>
                  <button
                    type="button"
                    onClick={switchMode(isLogin ? 'signup' : 'login')}
                    className="lp-mono text-[11px] uppercase tracking-[0.16em] text-[#38BDF8] hover:text-white inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
                  >
                    <span>{isLogin ? 'CREATE ACCOUNT' : 'SIGN IN INSTEAD'}</span>
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </CornerBracketBox>
            </div>

            {/* Bottom Architectural Footer Strip */}
            <div className="px-6 py-4 border-t border-white/[0.085] flex flex-wrap items-center justify-between gap-4 lp-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
              <span>JWT SESSION + BCRYPT AUTH</span>
              <div className="flex items-center gap-5">
                <Link to="/privacy" className="hover:text-white transition-colors">
                  PRIVACY
                </Link>
                <Link to="/terms" className="hover:text-white transition-colors">
                  TERMS
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
