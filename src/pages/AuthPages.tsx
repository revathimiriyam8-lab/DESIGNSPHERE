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
