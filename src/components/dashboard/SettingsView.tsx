import React, { useRef, useState } from 'react';
import { Download, RefreshCw, ShieldAlert, Upload } from 'lucide-react';
import {
  changeUserPassword,
  expireSessionNowForTesting,
  extendSession,
  updateUserProfile,
} from '../../services/auth';
import {
  clearUserWorkspaceData,
  exportWorkspaceBackup,
  formatBytes,
  restoreWorkspaceBackup,
} from '../../services/storage';
import type { AuthSession, StorageStats } from '../../types/design';
import { ConfirmModal } from '../common/ConfirmModal';
import { useToast } from '../common/Toast';

interface SettingsViewProps {
  session: AuthSession;
  storageStats: StorageStats;
  onSessionUpdated: (next: AuthSession | null) => void;
  onWorkspaceChanged: () => Promise<void>;
}

export function SettingsView({
  session,
  storageStats,
  onSessionUpdated,
  onWorkspaceChanged,
}: SettingsViewProps) {
  const { showToast } = useToast();
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(session.name);
  const [roleTitle, setRoleTitle] = useState(session.roleTitle);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await updateUserProfile(session.userId, { name, roleTitle });
      onSessionUpdated(updated);
      showToast('Profile settings saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await changeUserPassword(session.userId, currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      showToast('Local password updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not change password.', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleExportBackup = async () => {
    const payload = await exportWorkspaceBackup(session.userId, session.email);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `designsphere-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Workspace backup JSON downloaded', 'success');
  };

  const handleRestoreFile = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const text = await files[0].text();
      const summary = await restoreWorkspaceBackup(session.userId, text);
      await onWorkspaceChanged();
      showToast(
        `Restored ${summary.importedProjects} designs, ${summary.importedFolders} folders, ${summary.importedKits} brand kits`,
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to restore backup.', 'error');
    } finally {
      if (restoreInputRef.current) restoreInputRef.current.value = '';
    }
  };

  const handleExtendSession = () => {
    const next = extendSession();
    onSessionUpdated(next);
    showToast('Session extended by 24 hours', 'success');
  };

  const handleTestExpiry = () => {
    expireSessionNowForTesting();
    onSessionUpdated(null);
  };

  const handleClearWorkspace = async () => {
    setConfirmClearOpen(false);
    await clearUserWorkspaceData(session.userId);
    await onWorkspaceChanged();
    showToast('All projects and workspace data cleared for this account', 'info');
  };

  const usagePercent = Math.min(
    100,
    Math.max(1, Math.round((storageStats.totalBytes / storageStats.quotaEstimateBytes) * 100))
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#1E1C1A]">Profile &amp; Workspace Settings</h2>
        <p className="text-sm text-[#57524C] mt-0.5">
          Manage your local demonstration profile, session expiry, and full workspace backup/restore.
        </p>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#1E1C1A]">Account Profile</h3>
            <p className="text-xs text-[#57524C]">Signed in locally as {session.email}</p>
          </div>
          <span className="text-xs font-mono text-[#756F67]">Local Demo Account</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-name" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
              Display Name
            </label>
            <input
              id="set-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="set-role" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
              Role / Studio Title
            </label>
            <input
              id="set-role"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg transition-colors"
        >
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      {/* Password Update */}
      <form onSubmit={handleChangePassword} className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#1E1C1A]">Change Local Password</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pw-curr" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
              Current Password
            </label>
            <input
              id="pw-curr"
              type="password"
              required
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="pw-new" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
              New Password
            </label>
            <input
              id="pw-new"
              type="password"
              required
              minLength={6}
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            />
          </div>
          <div>
            <label htmlFor="pw-conf" className="block text-xs font-semibold text-[#3F3B36] mb-1.5">
              Confirm New
            </label>
            <input
              id="pw-conf"
              type="password"
              required
              minLength={6}
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#D5CCC0] rounded-lg"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingPw}
          className="px-4 py-2 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#D5CCC0] rounded-lg"
        >
          {savingPw ? 'Updating...' : 'Update Password'}
        </button>
      </form>

      {/* Session & Storage */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-[#1E1C1A]">Session &amp; Security</h3>
          <p className="text-xs text-[#57524C] leading-relaxed">
            Sessions expire automatically after 24 hours. Current expiry:{' '}
            <span className="font-mono text-[#1E1C1A]">
              {new Date(session.expiresAt).toLocaleString()}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExtendSession}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#D5CCC0] rounded-lg"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh +24h
            </button>
            <button
              type="button"
              onClick={handleTestExpiry}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#B33828] bg-[#FCE9E6] hover:bg-[#FCE9E6]/80 rounded-lg"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Simulate Expiry
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#1E1C1A]">Local Storage Usage</h3>
            <span className="font-mono text-xs text-[#57524C] tabular-nums">
              {formatBytes(storageStats.totalBytes)}
            </span>
          </div>
          <div className="w-full h-2 bg-[#F3EDE2] rounded-full overflow-hidden">
            <div className="h-full bg-[#E85D4A]" style={{ width: `${usagePercent}%` }} />
          </div>
          <p className="text-xs text-[#57524C] tabular-nums">
            {storageStats.projectsCount} designs · {storageStats.assetsCount} uploaded assets ·{' '}
            {storageStats.snapshotsCount} snapshots · {storageStats.brandKitsCount} brand kits
          </p>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="bg-white border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#1E1C1A]">Backup, Restore &amp; Reset</h3>
        <p className="text-xs text-[#57524C] leading-relaxed">
          Export your entire local workspace (projects, folders, brand kits, uploaded assets, and snapshots) as a single JSON backup, or restore from an existing backup file.
        </p>

        <input
          ref={restoreInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => handleRestoreFile(e.target.files)}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E1C1A] hover:bg-[#2D2A27] rounded-lg"
          >
            <Download className="w-3.5 h-3.5" />
            Download Workspace Backup
          </button>
          <button
            type="button"
            onClick={() => restoreInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1E1C1A] bg-[#FAF6F0] hover:bg-[#F3EDE2] border border-[#D5CCC0] rounded-lg"
          >
            <Upload className="w-3.5 h-3.5" />
            Restore from Backup JSON
          </button>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#B33828] bg-[#FCE9E6] hover:bg-[#FCE9E6]/80 rounded-lg ml-auto"
          >
            Clear Account Workspace
          </button>
        </div>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all workspace data?"
        description="This permanently removes all designs, folders, assets, brand kits, and version snapshots for your current local account. Download a backup first if you want to keep your work."
        confirmLabel="Clear Workspace"
        danger
        onConfirm={handleClearWorkspace}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
