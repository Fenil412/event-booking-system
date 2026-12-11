import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, Plus, Search, Shield, UserCheck, UserX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { adminApi } from '@/api/adminApi.js';
import { getApiErrorMessage } from '@/api/axiosInstance.js';
import UserDetailsDialog from '@/components/admin/UserDetailsDialog.jsx';
import { EmptyState, ErrorState, Pagination } from '@/components/common/EmptyState.jsx';
import Badge from '@/components/ui/Badge.jsx';
import Button from '@/components/ui/Button.jsx';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog.jsx';
import { Input, Label, SelectInput } from '@/components/ui/Input.jsx';
import { TableSkeleton } from '@/components/ui/Skeleton.jsx';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  TableWrapper,
} from '@/components/ui/Table.jsx';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/Tooltip.jsx';
import { useAuth } from '@/hooks/useAuth.js';
import { useDebounce } from '@/hooks/useDebounce.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { formatDate } from '@/utils/formatters.js';
import { buildCreateUserSchema } from '@/utils/validators.js';

export default function SuperAdminUsersPage() {
  const { t } = useTranslation(['admin', 'auth', 'common']);
  const { user: currentUser } = useAuth();
  const { language } = useLanguage();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [roleTarget, setRoleTarget] = useState(null);
  const [nextRole, setNextRole] = useState('USER');
  const [detailUserId, setDetailUserId] = useState(null);

  const debouncedQ = useDebounce(search, 350);

  const usersQuery = useQuery({
    queryKey: ['admin', 'users', { page, debouncedQ, roleFilter, statusFilter }],
    queryFn: ({ signal }) =>
      adminApi.listUsers(
        {
          page,
          limit: 12,
          ...(debouncedQ ? { q: debouncedQ } : {}),
          ...(roleFilter ? { role: roleFilter } : {}),
          ...(statusFilter ? { isActive: statusFilter } : {}),
        },
        signal
      ),
  });

  const schema = useMemo(() => buildCreateUserSchema(t), [t]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', role: 'ADMIN' },
  });

  const createMutation = useMutation({
    mutationFn: (payload) => adminApi.createUser(payload),
    onSuccess: () => {
      toast.success(t('admin:users.createSuccess'));
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      reset();
      setCreateOpen(false);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t('common:errors.generic'))),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, isActive }) => adminApi.updateUserStatus(id, isActive),
    onSuccess: () => {
      toast.success(t('admin:users.statusSuccess'));
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t('common:errors.generic'))),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => adminApi.updateUserRole(id, role),
    onSuccess: () => {
      toast.success(t('admin:users.roleSuccess'));
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      setRoleTarget(null);
    },
    onError: (err) => toast.error(getApiErrorMessage(err, t('common:errors.generic'))),
  });

  const users = usersQuery.data?.users || [];
  const pagination = usersQuery.data?.pagination;

  return (
    <>
      <Helmet>
        <title>{`${t('admin:users.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              {t('admin:users.title')}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">{t('admin:users.subtitle')}</p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>{t('admin:users.createBtn')}</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t('admin:users.searchPlaceholder')}
              className="pl-10"
            />
          </div>

          <SelectInput
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-40"
          >
            <option value="">{t('admin:users.allRoles')}</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </SelectInput>

          <SelectInput
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-40"
          >
            <option value="">{t('admin:users.allStatuses')}</option>
            <option value="true">{t('common:status.active')}</option>
            <option value="false">{t('common:status.inactive')}</option>
          </SelectInput>
        </div>

        {usersQuery.isLoading ? (
          <TableSkeleton rows={6} />
        ) : usersQuery.isError ? (
          <ErrorState onRetry={() => usersQuery.refetch()} />
        ) : users.length === 0 ? (
          <EmptyState title={t('common:errors.notFoundTitle')} />
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('auth:fields.name')}</TableHeaderCell>
                  <TableHeaderCell>Role</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Joined</TableHeaderCell>
                  <TableHeaderCell className="text-right"> </TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="font-medium">{u.name}</div>
                        <div className="text-xs text-ink-muted">{u.email}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'SUPER_ADMIN' ? 'indigo' : 'default'}>
                          {t(`common:roles.${u.role}`)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.isActive ? 'success' : 'error'}>
                          {u.isActive ? t('common:status.active') : t('common:status.inactive')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-ink-secondary">
                        {formatDate(u.createdAt, language)}
                      </TableCell>
                      <TableCell className="text-right">
                        <TooltipProvider delayDuration={200}>
                          <div className="flex justify-end gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setDetailUserId(u.id)}
                                  aria-label={t('common:actions.viewDetails')}
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('common:actions.viewDetails')}</TooltipContent>
                            </Tooltip>
                            <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => {
                              setRoleTarget(u);
                              setNextRole(u.role);
                            }}
                          >
                            <Shield className="h-3.5 w-3.5" />
                            <span>{t('admin:users.changeRole')}</span>
                          </Button>
                          <Button
                            variant={u.isActive ? 'destructive' : 'secondary'}
                            size="sm"
                            disabled={isSelf || statusMutation.isPending}
                            onClick={() =>
                              statusMutation.mutate({ id: u.id, isActive: !u.isActive })
                            }
                          >
                            {u.isActive ? (
                              <>
                                <UserX className="h-3.5 w-3.5" />
                                <span>{t('admin:users.deactivate')}</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5" />
                                <span>{t('admin:users.activate')}</span>
                              </>
                            )}
                          </Button>
                          </div>
                        </TooltipProvider>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableWrapper>
        )}

        {pagination ? (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        ) : null}
      </div>

      {/* Create Managed User Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin:users.createTitle')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit((vals) => createMutation.mutate(vals))} className="space-y-4">
            <div>
              <Label>{t('auth:fields.name')}</Label>
              <Input className="mt-1" {...register('name')} />
              {errors.name ? (
                <p className="mt-1 text-xs text-rose-500">{errors.name.message}</p>
              ) : null}
            </div>
            <div>
              <Label>{t('auth:fields.email')}</Label>
              <Input type="email" className="mt-1" {...register('email')} />
              {errors.email ? (
                <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>
              ) : null}
            </div>
            <div>
              <Label>{t('auth:fields.password')}</Label>
              <Input type="password" className="mt-1" {...register('password')} />
              {errors.password ? (
                <p className="mt-1 text-xs text-rose-500">{errors.password.message}</p>
              ) : null}
            </div>
            <div>
              <Label>Role</Label>
              <select
                className="mt-1 flex h-10 w-full rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary"
                {...register('role')}
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" loading={isSubmitting || createMutation.isPending}>
                {t('common:actions.create')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Change Role Dialog */}
      <Dialog open={Boolean(roleTarget)} onOpenChange={() => setRoleTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin:users.changeRole')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-ink-secondary">{roleTarget?.email}</p>
            <select
              value={nextRole}
              onChange={(e) => setNextRole(e.target.value)}
              className="flex h-10 w-full rounded-xl border border-surface-border bg-surface-secondary px-3 text-sm text-ink-primary"
            >
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleTarget(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              loading={roleMutation.isPending}
              onClick={() => roleMutation.mutate({ id: roleTarget.id, role: nextRole })}
            >
              {t('common:actions.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <UserDetailsDialog
        userId={detailUserId}
        onClose={() => setDetailUserId(null)}
      />
    </>
  );
}
