import { useState } from 'react';
import { Lock, ShieldCheck, Unlock } from 'lucide-react';
import { toast } from 'sonner';

import { useAppSelector } from '../../app/hooks';
import { AdminTable, type AdminTableColumn } from '../../components/admin/AdminTable';
import { Pagination } from '../../components/admin/Pagination';
import { SearchInput } from '../../components/admin/SearchInput';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import {
  useGetUsersQuery,
  useUpdateUserStatusMutation,
} from '../../features/admin/adminApi';
import type { AuthUser, UserRole } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime } from '../../utils/date';

const selectClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';

function getRoleLabel(role: UserRole): string {
  return role === 'ADMIN' ? 'Admin' : 'Student';
}

export function AdminUsersPage() {
  const currentAdmin = useAppSelector((state) => state.auth.user);
  const [keyword, setKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [page, setPage] = useState(1);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const { data, error, isLoading, refetch } = useGetUsersQuery({
    keyword: keyword.trim() || undefined,
    role: roleFilter || undefined,
    page,
    limit: 10,
  });
  const [updateUserStatus, { isLoading: isUpdatingStatus }] =
    useUpdateUserStatusMutation();

  const handleToggleStatus = async (user: AuthUser) => {
    const nextIsActive = !user.isActive;
    setPendingUserId(user.id);

    try {
      await updateUserStatus({
        id: user.id,
        body: {
          isActive: nextIsActive,
        },
      }).unwrap();

      toast.success(
        nextIsActive ? 'Da mo khoa tai khoan thanh cong.' : 'Da khoa tai khoan thanh cong.',
      );
    } catch (updateError) {
      const isSelfDeactivateAttempt = !nextIsActive && user.id === currentAdmin?.id;

      if (isSelfDeactivateAttempt) {
        toast.error('Ban khong the tu khoa tai khoan admin dang dang nhap.');
      } else {
        toast.error(
          getApiErrorMessage(updateError, 'Khong the cap nhat trang thai nguoi dung luc nay.'),
        );
      }
    } finally {
      setPendingUserId(null);
    }
  };

  const userColumns: AdminTableColumn<AuthUser>[] = [
    {
      id: 'user',
      header: 'User',
      render: (user) => (
        <div className="space-y-1">
          <p className="font-semibold text-[color:var(--ink)]">{user.fullName}</p>
          <p className="text-xs text-[color:var(--ink)]/58">{user.email}</p>
        </div>
      ),
    },
    {
      id: 'role',
      header: 'Role',
      render: (user) => getRoleLabel(user.role),
    },
    {
      id: 'level',
      header: 'Level',
      render: (user) => user.level ?? '--',
    },
    {
      id: 'dailyGoal',
      header: 'Daily goal',
      render: (user) => user.dailyGoal,
    },
    {
      id: 'streak',
      header: 'Streak',
      render: (user) => user.currentStreak,
    },
    {
      id: 'xp',
      header: 'Total XP',
      render: (user) => user.totalXp,
    },
    {
      id: 'status',
      header: 'Status',
      render: (user) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            user.isActive
              ? 'bg-[color:var(--green)]/34 text-[color:var(--ink)]'
              : 'bg-[color:var(--pink)]/34 text-[color:var(--ink)]'
          }`}
        >
          {user.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      id: 'createdAt',
      header: 'Created',
      render: (user) => formatDateTime(user.createdAt),
    },
    {
      id: 'actions',
      header: 'Action',
      render: (user) => {
        const isPending = isUpdatingStatus && pendingUserId === user.id;

        return (
          <HandDrawnButton
            disabled={isPending}
            onClick={() => {
              void handleToggleStatus(user);
            }}
            size="compact"
            variant="secondary"
          >
            {user.isActive ? (
              <Lock className="mr-2 h-4 w-4" />
            ) : (
              <Unlock className="mr-2 h-4 w-4" />
            )}
            {isPending ? 'Dang cap nhat...' : user.isActive ? 'Khoa' : 'Mo khoa'}
          </HandDrawnButton>
        );
      },
    },
  ];

  if (isLoading && !data) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Dang tai danh sach nguoi dung..." />
      </PaperCard>
    );
  }

  if (error && !data) {
    return (
      <ErrorState
        title="Khong tai duoc danh sach nguoi dung"
        description={getApiErrorMessage(
          error,
          'Khong the lay du lieu admin users tu backend.',
        )}
        actionLabel="Thu lai"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
              Admin Users
            </p>
            <h1 className="text-3xl font-black text-[color:var(--ink)]">
              User management dang dung API that
            </h1>
            <p className="max-w-3xl text-sm leading-7 text-[color:var(--ink)]/72">
              Trang nay doc du lieu tu GET /admin/users, filter theo keyword va role,
              phan trang theo meta backend, va khoa/mo khoa bang PATCH
              /admin/users/:id/status.
            </p>
          </div>

          <div className="rounded-[24px] bg-[color:var(--paper)]/84 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-[18px] bg-[color:var(--green)]/34 p-3">
                <ShieldCheck className="h-5 w-5 text-[color:var(--ink)]" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/56">
                  Current admin
                </p>
                <p className="text-lg font-black text-[color:var(--ink)]">
                  {currentAdmin?.fullName ?? 'Admin'}
                </p>
                <p className="text-sm text-[color:var(--ink)]/72">
                  {currentAdmin?.email ?? '--'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </PaperCard>

      <PaperCard className="space-y-5 bg-white/90">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px_220px]">
          <SearchInput
            label="Search"
            onChange={(value) => {
              setKeyword(value);
              setPage(1);
            }}
            placeholder="Linh, student@example.com..."
            value={keyword}
          />

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[color:var(--ink)]">
              Role
            </span>
            <select
              className={selectClassName}
              onChange={(event) => {
                setRoleFilter(event.target.value as UserRole | '');
                setPage(1);
              }}
              value={roleFilter}
            >
              <option value="">Tat ca role</option>
              <option value="ADMIN">Admin</option>
              <option value="STUDENT">Student</option>
            </select>
          </label>

          <div className="rounded-[20px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/76 px-4 py-4 text-sm text-[color:var(--ink)]/72">
            Tong hien thi:{' '}
            <strong className="text-[color:var(--ink)]">
              {pagination?.totalItems ?? data?.items.length ?? 0}
            </strong>
          </div>
        </div>

        <AdminTable
          columns={userColumns}
          emptyDescription="Khong co nguoi dung nao khop voi bo loc hien tai."
          emptyTitle="Khong tim thay nguoi dung"
          rowKey={(user) => user.id}
          rows={data?.items ?? []}
        />

        {pagination && pagination.totalItems > 0 ? (
          <Pagination meta={pagination} onPageChange={setPage} />
        ) : null}
      </PaperCard>
    </div>
  );
}
