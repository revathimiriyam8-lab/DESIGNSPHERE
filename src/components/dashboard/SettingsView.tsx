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

