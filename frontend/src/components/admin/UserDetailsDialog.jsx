import { useQuery } from '@tanstack/react-query';
import { Mail, Shield, UserCheck, UserX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '@/api/adminApi.js';
import CopyButton from '@/components/common/CopyButton.jsx';
import Badge from '@/components/ui/Badge.jsx';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import Skeleton from '@/components/ui/Skeleton.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';
import { formatDateTime } from '@/utils/formatters.js';

export function UserDetailsDialog({ userId, onClose }) {
  const { t } = useTranslation(['admin', 'auth', 'common']);
  const { language } = useLanguage();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: ({ signal }) => adminApi.getUserById(userId, signal),
    enabled: Boolean(userId),
  });

  const user = data?.user;

  return (
    <Dialog
      open={Boolean(userId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('common:actions.viewDetails')}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : user ? (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-surface-border bg-surface-secondary p-4">
              <div>
                <p className="text-base font-semibold text-ink-primary">{user.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-secondary">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{user.email}</span>
                </p>
              </div>
              <Badge variant={user.isActive ? 'success' : 'error'}>
                {user.isActive ? (
                  <UserCheck className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <UserX className="h-3 w-3" aria-hidden="true" />
                )}
                <span>
                  {user.isActive ? t('common:status.active') : t('common:status.inactive')}
                </span>
              </Badge>
            </div>

            <div className="space-y-2 rounded-xl border border-surface-border p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-secondary">ID</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="font-mono text-xs">{user.id}</span>
                  <CopyButton value={user.id} label="Copy user ID" />
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Role</span>
                <Badge variant="indigo">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  <span>{t(`common:roles.${user.role}`)}</span>
                </Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Created</span>
                <span className="text-xs text-ink-secondary">
                  {formatDateTime(user.createdAt, language)}
                </span>
              </div>
              {user.updatedAt ? (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Updated</span>
                  <span className="text-xs text-ink-secondary">
                    {formatDateTime(user.updatedAt, language)}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink-secondary">{t('common:errors.notFoundTitle')}</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default UserDetailsDialog;
