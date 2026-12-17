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
