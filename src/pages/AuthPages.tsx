import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Info, KeyRound, Loader2 } from 'lucide-react';
import {
  DEMO_CREDENTIALS,
  loginUser,
  loginWithDemoAccount,
  registerUser,
  resetLocalPassword,
  verifyEmailForReset,
} from '../services/auth';
import type { AuthSession } from '../types/design';
import { useToast } from '../components/common/Toast';

interface AuthPagesProps {
  mode: 'login' | 'register' | 'forgot-password';
  reason?: string;
  onNavigate: (hash: string) => void;
  onAuthenticated: (session: AuthSession) => void;
}

export function AuthPages({
  mode,
  reason,
  onNavigate,
  onAuthenticated,
}: AuthPagesProps) {
  const { showToast } = useToast();

  // Shared state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('Brand Designer');
  const [seedSamples, setSeedSamples] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Forgot password local flow state
  const [resetStep, setResetStep] = useState<'email' | 'new-password' | 'done'>('email');
  const [resetAccountName, setResetAccountName] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await loginUser(email, password);
      showToast(`Welcome back, ${session.name}`, 'success');
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const session = await loginWithDemoAccount();
      showToast('Signed in to Demo Studio Workspace', 'success');
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const session = await registerUser({
        name,
        email,
        password,
        roleTitle,
        seedSamples,
      });
      showToast(`Workspace created for ${session.name}`, 'success');
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your account email.');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyEmailForReset(email);
      if (!res.exists) {
        setError('No local account found for that email address in this browser.');
      } else {
        setResetAccountName(res.name || '');
        setResetStep('new-password');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify email.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await resetLocalPassword(email, password);
      setResetStep('done');
      showToast('Password updated locally. You can now sign in.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1E1C1A] flex flex-col">
      <header className="px-6 py-4 border-b border-[#E6DFD3] bg-[#FAF6F0] flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('#/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#57524C] hover:text-[#1E1C1A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to DesignSphere
        </button>
        <span className="font-display text-lg font-bold text-[#1E1C1A]">DesignSphere</span>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[440px]">
          {/* Local Demonstration Notice */}
          <div className="mb-5 p-3.5 rounded-xl bg-[#F3EDE2] border border-[#E6DFD3] flex items-start gap-2.5 text-xs text-[#3F3B36]">
            <Info className="w-4 h-4 text-[#E85D4A] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-[#1E1C1A]">Local Demonstration Authentication:</span>{' '}
              Credentials are salted &amp; SHA-256 hashed locally. Each user has a separated workspace stored in browser IndexedDB.
            </div>
          </div>

          {reason === 'expired' && (
            <div className="mb-4 p-3 rounded-xl bg-[#FCE9E6] border border-[#E85D4A]/40 text-xs text-[#B33828] font-medium">
              Your local session expired. Please sign in again to continue editing.
            </div>
          )}

          {reason === 'protected' && (
            <div className="mb-4 p-3 rounded-xl bg-[#FCE9E6] border border-[#E85D4A]/40 text-xs text-[#B33828] font-medium">
              Sign in or launch the demo account to access your workspace and canvas editor.
            </div>
          )}

          <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 sm:p-8 shadow-sm">
            {mode === 'login' && (
              <>
                <h1 className="font-display text-2xl font-bold text-[#1E1C1A]">
                  Sign in to your workspace
                </h1>
                <p className="mt-1.5 text-sm text-[#57524C]">
                  Access your saved artboards, brand kits, and asset library.
                </p>

                {error && (
                  <div role="alert" className="mt-4 p-3 rounded-lg bg-[#FCE9E6] border border-[#E85D4A]/30 text-xs text-[#B33828] font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleLogin} className="mt-5 space-y-4">
                  <div>
                    <label htmlFor="login-email" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="login-password" className="text-xs font-semibold text-[#3F3B36]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setResetStep('email');
                          onNavigate('#/forgot-password');
                        }}
                        className="text-xs font-medium text-[#E85D4A] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-3.5 py-2.5 pr-10 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#756F67] hover:text-[#1E1C1A] p-1"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Sign In
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs text-[#756F67]">
                  <span className="flex-1 h-px bg-[#E6DFD3]" />
                  <span>or explore instantly</span>
                  <span className="flex-1 h-px bg-[#E6DFD3]" />
                </div>

                <button
                  type="button"
                  disabled={loading}
                  onClick={handleDemoLogin}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-[#1E1C1A] bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#D5CCC0] rounded-lg transition-colors"
                >
                  Use Demo Studio Account ({DEMO_CREDENTIALS.email})
                </button>
                <p className="mt-2 text-[11px] text-center font-mono text-[#756F67]">
                  Demo password: {DEMO_CREDENTIALS.password}
                </p>

                <p className="mt-6 text-center text-sm text-[#57524C]">
                  New to DesignSphere?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      onNavigate('#/register');
                    }}
                    className="font-semibold text-[#E85D4A] hover:underline"
                  >
                    Create local account
                  </button>
                </p>
              </>
            )}

            {mode === 'register' && (
              <>
                <h1 className="font-display text-2xl font-bold text-[#1E1C1A]">
                  Create your local workspace
                </h1>
                <p className="mt-1.5 text-sm text-[#57524C]">
                  Your projects and brand kits stay separated under your account.
                </p>

                {error && (
                  <div role="alert" className="mt-4 p-3 rounded-lg bg-[#FCE9E6] border border-[#E85D4A]/30 text-xs text-[#B33828] font-medium">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegister} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="reg-name" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                        Full Name
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="reg-role" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                        Role / Title
                      </label>
                      <input
                        id="reg-role"
                        type="text"
                        value={roleTitle}
                        onChange={(e) => setRoleTitle(e.target.value)}
                        placeholder="Brand Designer"
                        className="w-full px-3.5 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@studio.com"
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-password" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                      Password (min. 6 characters)
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a password"
                        className="w-full px-3.5 py-2 pr-10 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#756F67] hover:text-[#1E1C1A] p-1"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="reg-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-3.5 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-[#57524C] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={seedSamples}
                      onChange={(e) => setSeedSamples(e.target.checked)}
                      className="mt-0.5 accent-[#E85D4A]"
                    />
                    <span>Include 3 starter templates &amp; sample Brand Kit in my new workspace</span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Create Account &amp; Enter Studio
                  </button>
                </form>

                <p className="mt-6 text-center text-sm text-[#57524C]">
                  Already have a local account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      onNavigate('#/login');
                    }}
                    className="font-semibold text-[#E85D4A] hover:underline"
                  >
                    Sign in
                  </button>
                </p>
              </>
            )}

            {mode === 'forgot-password' && (
              <>
                <div className="w-10 h-10 rounded-xl bg-[#FCE9E6] text-[#E85D4A] flex items-center justify-center mb-4">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h1 className="font-display text-2xl font-bold text-[#1E1C1A]">
                  Reset local account password
                </h1>
                <p className="mt-1.5 text-sm text-[#57524C]">
                  Verify your browser-stored account email to set a new local password.
                </p>

                {error && (
                  <div role="alert" className="mt-4 p-3 rounded-lg bg-[#FCE9E6] border border-[#E85D4A]/30 text-xs text-[#B33828] font-medium">
                    {error}
                  </div>
                )}

                {resetStep === 'email' && (
                  <form onSubmit={handleVerifyResetEmail} className="mt-5 space-y-4">
                    <div>
                      <label htmlFor="reset-email" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                        Registered Email
                      </label>
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={DEMO_CREDENTIALS.email}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors"
                    >
                      Verify Local Account
                    </button>
                  </form>
                )}

                {resetStep === 'new-password' && (
                  <form onSubmit={handleCompleteReset} className="mt-5 space-y-4">
                    <div className="p-3 rounded-lg bg-[#FAF6F0] border border-[#E6DFD3] text-xs text-[#3F3B36]">
                      Account verified for <span className="font-semibold">{resetAccountName || email}</span>. Choose a new password below.
                    </div>
                    <div>
                      <label htmlFor="reset-new-pw" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                        New Password
                      </label>
                      <input
                        id="reset-new-pw"
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                    </div>
                    <div>
                      <label htmlFor="reset-confirm-pw" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
                        Confirm New Password
                      </label>
                      <input
                        id="reset-confirm-pw"
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg text-[#1E1C1A]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#E85D4A] hover:bg-[#D14836] rounded-lg transition-colors"
                    >
                      Update Local Password
                    </button>
                  </form>
                )}

                {resetStep === 'done' && (
                  <div className="mt-5 space-y-4">
                    <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E6DFD3] text-sm text-[#1E1C1A]">
                      Your password has been updated in IndexedDB.
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('#/login')}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg transition-colors"
                    >
                      Return to Sign In
                    </button>
                  </div>
                )}

                <p className="mt-6 text-center text-sm text-[#57524C]">
                  Remembered it?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      onNavigate('#/login');
                    }}
                    className="font-semibold text-[#E85D4A] hover:underline"
                  >
                    Back to Sign In
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
