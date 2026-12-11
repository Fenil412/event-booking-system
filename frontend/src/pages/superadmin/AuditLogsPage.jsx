import { useQuery } from '@tanstack/react-query';
import { ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { adminApi } from '@/api/adminApi.js';
import CopyButton from '@/components/common/CopyButton.jsx';
import { EmptyState, ErrorState, Pagination } from '@/components/common/EmptyState.jsx';
import Badge from '@/components/ui/Badge.jsx';
import { Input, Label } from '@/components/ui/Input.jsx';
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
import { useDebounce } from '@/hooks/useDebounce.js';
import { useLanguage } from '@/hooks/useLanguage.js';
import { formatDateTime } from '@/utils/formatters.js';

export default function AuditLogsPage() {
  const { t } = useTranslation(['admin', 'events', 'common']);
  const { language } = useLanguage();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [entityType, setEntityType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const debouncedAction = useDebounce(action, 350);
  const debouncedEntity = useDebounce(entityType, 350);

  const query = useQuery({
    queryKey: ['admin', 'audit-logs', { page, debouncedAction, debouncedEntity, startDate, endDate }],
    queryFn: ({ signal }) =>
      adminApi.getAuditLogs(
        {
          page,
          limit: 15,
          ...(debouncedAction ? { action: debouncedAction } : {}),
          ...(debouncedEntity ? { entityType: debouncedEntity } : {}),
          ...(startDate
            ? { startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString() }
            : {}),
          ...(endDate
            ? { endDate: new Date(`${endDate}T23:59:59.999Z`).toISOString() }
            : {}),
        },
        signal
      ),
  });

  const logs = query.data?.auditLogs || [];
  const pagination = query.data?.pagination;

  return (
    <>
      <Helmet>
        <title>{`${t('admin:auditLogs.title')} — ${t('common:brand')}`}</title>
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {t('admin:auditLogs.title')}
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">{t('admin:auditLogs.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label className="text-xs text-ink-secondary">Action</Label>
            <Input
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
              placeholder={t('admin:auditLogs.actionFilter')}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs text-ink-secondary">{t('admin:auditLogs.entity')}</Label>
            <Input
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                setPage(1);
              }}
              placeholder={t('admin:auditLogs.entityFilter')}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs text-ink-secondary">
              {t('events:explore.filters.startDate')}
            </Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs text-ink-secondary">
              {t('events:explore.filters.endDate')}
            </Label>
            <Input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="mt-1"
            />
          </div>
        </div>

        {query.isLoading ? (
          <TableSkeleton rows={6} />
        ) : query.isError ? (
          <ErrorState onRetry={() => query.refetch()} />
        ) : logs.length === 0 ? (
          <EmptyState icon={ClipboardList} variant="audit" title={t('admin:auditLogs.empty')} />
        ) : (
          <TableWrapper>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>{t('admin:auditLogs.timestamp')}</TableHeaderCell>
                  <TableHeaderCell>Action</TableHeaderCell>
                  <TableHeaderCell>{t('admin:auditLogs.actor')}</TableHeaderCell>
                  <TableHeaderCell>{t('admin:auditLogs.entity')}</TableHeaderCell>
                  <TableHeaderCell>{t('admin:auditLogs.metadata')}</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap text-xs text-ink-secondary">
                      {formatDateTime(log.createdAt, language)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="indigo">{log.action}</Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {log.actor ? (
                        <div>
                          <div className="font-medium text-ink-primary">{log.actor.email}</div>
                          <div className="text-ink-muted">{log.actor.role}</div>
                        </div>
                      ) : (
                        <span className="text-ink-muted">System</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      <span className="font-medium">{log.entityType}</span>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-ink-muted">{log.entityId}</span>
                        <CopyButton value={log.entityId} label="Copy entity ID" />
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate font-mono text-[11px] text-ink-secondary">
                      {log.metadata ? JSON.stringify(log.metadata) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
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
    </>
  );
}
