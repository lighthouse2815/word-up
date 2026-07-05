import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { PencilLine, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { AdminFormModal } from '../../components/admin/AdminFormModal';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { AdminTable, type AdminTableColumn } from '../../components/admin/AdminTable';
import { SearchInput } from '../../components/admin/SearchInput';
import { ErrorState } from '../../components/common/ErrorState';
import { HandDrawnButton } from '../../components/common/HandDrawnButton';
import { LoadingState } from '../../components/common/LoadingState';
import { PaperCard } from '../../components/common/PaperCard';
import {
  useCreateAchievementMutation,
  useDeleteAchievementMutation,
  useGetAdminAchievementsQuery,
  useUpdateAchievementMutation,
} from '../../features/admin/adminApi';
import type { AdminAchievement } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';

const suggestedConditionTypes = [
  'LEARN_WORDS',
  'STREAK',
  'STREAK_DAYS',
  'XP',
  'QUIZZES_DONE',
  'FAVORITES_COUNT',
] as const;

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value.length === 0 || /^https?:\/\//.test(value),
    'Icon URL phai bat dau bang http:// hoac https://.',
  );

const achievementSchema = z.object({
  name: z.string().trim().min(1, 'Name la bat buoc.').max(200),
  description: z.string().trim().max(2000),
  iconUrl: optionalUrlSchema,
  conditionType: z.string().trim().min(1, 'Condition type la bat buoc.').max(100),
  conditionValue: z
    .number()
    .int('Condition value phai la so nguyen.')
    .min(1, 'Condition value phai lon hon hoac bang 1.'),
  isActive: z.boolean(),
});

type AchievementFormValues = z.infer<typeof achievementSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';
const textareaClassName = `${inputClassName} min-h-28 resize-y`;
const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';
const errorClassName = 'mt-2 text-sm text-rose-600';

function createDefaultAchievementValues(): AchievementFormValues {
  return {
    name: '',
    description: '',
    iconUrl: '',
    conditionType: suggestedConditionTypes[0],
    conditionValue: 1,
    isActive: true,
  };
}

function mapAchievementToFormValues(
  achievement: AdminAchievement,
): AchievementFormValues {
  return {
    name: achievement.name,
    description: achievement.description ?? '',
    iconUrl: achievement.iconUrl ?? '',
    conditionType: achievement.conditionType,
    conditionValue: achievement.conditionValue,
    isActive: achievement.isActive,
  };
}

function toOptionalString(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function AdminAchievementsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] =
    useState<AdminAchievement | null>(null);
  const [achievementToDelete, setAchievementToDelete] =
    useState<AdminAchievement | null>(null);

  const {
    data: achievements = [],
    error,
    isLoading,
    refetch,
  } = useGetAdminAchievementsQuery();
  const [createAchievement, { isLoading: isCreating }] =
    useCreateAchievementMutation();
  const [updateAchievement, { isLoading: isUpdating }] =
    useUpdateAchievementMutation();
  const [deleteAchievement, { isLoading: isDeleting }] =
    useDeleteAchievementMutation();

  const form = useForm<AchievementFormValues>({
    resolver: zodResolver(achievementSchema),
    defaultValues: createDefaultAchievementValues(),
  });

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    if (!editingAchievement) {
      form.reset(createDefaultAchievementValues());
      return;
    }

    form.reset(mapAchievementToFormValues(editingAchievement));
  }, [editingAchievement, form, isModalOpen]);

  if (isLoading && achievements.length === 0) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Dang tai achievements..." />
      </PaperCard>
    );
  }

  if (error && achievements.length === 0) {
    return (
      <ErrorState
        title="Khong tai duoc achievements"
        description={getApiErrorMessage(
          error,
          'Khong the lay danh sach admin achievements tu backend.',
        )}
        actionLabel="Thu lai"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const filteredAchievements = achievements.filter((achievement) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) {
      return true;
    }

    return (
      achievement.name.toLowerCase().includes(normalizedSearch) ||
      achievement.conditionType.toLowerCase().includes(normalizedSearch) ||
      (achievement.description ?? '').toLowerCase().includes(normalizedSearch)
    );
  });

  const achievementColumns: AdminTableColumn<AdminAchievement>[] = [
    {
      id: 'name',
      header: 'Achievement',
      render: (achievement) => (
        <div className="space-y-1">
          <p className="font-semibold text-[color:var(--ink)]">{achievement.name}</p>
          <p className="text-xs text-[color:var(--ink)]/58">
            {achievement.description ?? 'Khong co mo ta.'}
          </p>
        </div>
      ),
    },
    {
      id: 'condition',
      header: 'Condition',
      render: (achievement) => (
        <div>
          <p className="font-semibold text-[color:var(--ink)]">
            {achievement.conditionType}
          </p>
          <p className="text-xs text-[color:var(--ink)]/58">
            Value: {achievement.conditionValue}
          </p>
        </div>
      ),
    },
    {
      id: 'icon',
      header: 'Icon URL',
      render: (achievement) => achievement.iconUrl ?? '--',
    },
    {
      id: 'status',
      header: 'Status',
      render: (achievement) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            achievement.isActive
              ? 'bg-[color:var(--green)]/34 text-[color:var(--ink)]'
              : 'bg-[color:var(--pink)]/34 text-[color:var(--ink)]'
          }`}
        >
          {achievement.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Action',
      render: (achievement) => (
        <div className="flex flex-wrap gap-2">
          <HandDrawnButton
            onClick={() => {
              setEditingAchievement(achievement);
              setIsModalOpen(true);
            }}
            size="compact"
            variant="secondary"
          >
            <PencilLine className="mr-2 h-4 w-4" />
            Sua
          </HandDrawnButton>
          <HandDrawnButton
            onClick={() => setAchievementToDelete(achievement)}
            size="compact"
            variant="secondary"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Xoa
          </HandDrawnButton>
        </div>
      ),
    },
  ];

  const isSubmitting = isCreating || isUpdating;

  const handleCloseModal = () => {
    setEditingAchievement(null);
    setIsModalOpen(false);
    form.reset(createDefaultAchievementValues());
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      description: toOptionalString(values.description),
      iconUrl: toOptionalString(values.iconUrl),
      conditionType: values.conditionType.trim(),
      conditionValue: values.conditionValue,
      isActive: values.isActive,
    };

    try {
      if (editingAchievement) {
        await updateAchievement({
          id: editingAchievement.id,
          body: payload,
        }).unwrap();
        toast.success('Da cap nhat achievement.');
      } else {
        await createAchievement(payload).unwrap();
        toast.success('Da tao achievement moi.');
      }

      handleCloseModal();
    } catch (submitError) {
      toast.error(
        getApiErrorMessage(submitError, 'Khong the luu achievement luc nay.'),
      );
    }
  });

  const handleDelete = async () => {
    if (!achievementToDelete) {
      return;
    }

    try {
      await deleteAchievement(achievementToDelete.id).unwrap();
      toast.success('Da xoa mem achievement.');
      setAchievementToDelete(null);
    } catch (deleteError) {
      toast.error(
        getApiErrorMessage(deleteError, 'Khong the xoa achievement luc nay.'),
      );
    }
  };

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Achievements
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          CRUD achievements bang admin API that
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Trang nay doc tu GET /admin/achievements va mutate qua
          POST/PATCH/DELETE /admin/achievements. Delete la soft delete o backend.
        </p>
      </PaperCard>

      <PaperCard className="space-y-5 bg-white/90">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SearchInput
            label="Search"
            onChange={setSearchTerm}
            placeholder="Quiz, streak, XP..."
            value={searchTerm}
          />
          <HandDrawnButton
            onClick={() => {
              setEditingAchievement(null);
              setIsModalOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Them achievement
          </HandDrawnButton>
        </div>

        <AdminTable
          columns={achievementColumns}
          emptyDescription="Khong co achievement nao khop voi tu khoa hien tai."
          emptyTitle="Khong tim thay achievement"
          rowKey={(achievement) => achievement.id}
          rows={filteredAchievements}
        />
      </PaperCard>

      <AdminFormModal
        description={
          editingAchievement
            ? 'Cap nhat achievement qua PATCH /admin/achievements/:id.'
            : 'Tao achievement moi qua POST /admin/achievements.'
        }
        disableSubmit={isSubmitting}
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        open={isModalOpen}
        panelClassName="max-w-3xl"
        submitLabel={editingAchievement ? 'Luu thay doi' : 'Tao achievement'}
        submittingLabel={editingAchievement ? 'Dang cap nhat...' : 'Dang tao...'}
        title={editingAchievement ? 'Cap nhat achievement' : 'Tao achievement moi'}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClassName} htmlFor="achievement-name">
              Name
            </label>
            <input
              id="achievement-name"
              className={inputClassName}
              {...form.register('name')}
            />
            {form.formState.errors.name ? (
              <p className={errorClassName}>{form.formState.errors.name.message}</p>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <label className={labelClassName} htmlFor="achievement-description">
              Description
            </label>
            <textarea
              id="achievement-description"
              className={textareaClassName}
              {...form.register('description')}
            />
            {form.formState.errors.description ? (
              <p className={errorClassName}>
                {form.formState.errors.description.message}
              </p>
            ) : null}
          </div>

          <div>
            <label className={labelClassName} htmlFor="achievement-iconUrl">
              Icon URL
            </label>
            <input
              id="achievement-iconUrl"
              className={inputClassName}
              {...form.register('iconUrl')}
            />
            {form.formState.errors.iconUrl ? (
              <p className={errorClassName}>{form.formState.errors.iconUrl.message}</p>
            ) : null}
          </div>

          <div>
            <label className={labelClassName} htmlFor="achievement-conditionValue">
              Condition value
            </label>
            <input
              id="achievement-conditionValue"
              className={inputClassName}
              min={1}
              step={1}
              type="number"
              {...form.register('conditionValue', { valueAsNumber: true })}
            />
            {form.formState.errors.conditionValue ? (
              <p className={errorClassName}>
                {form.formState.errors.conditionValue.message}
              </p>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <label className={labelClassName} htmlFor="achievement-conditionType">
              Condition type
            </label>
            <input
              id="achievement-conditionType"
              className={inputClassName}
              list="achievement-condition-type-list"
              {...form.register('conditionType')}
            />
            <datalist id="achievement-condition-type-list">
              {suggestedConditionTypes.map((conditionType) => (
                <option key={conditionType} value={conditionType} />
              ))}
            </datalist>
            {form.formState.errors.conditionType ? (
              <p className={errorClassName}>
                {form.formState.errors.conditionType.message}
              </p>
            ) : null}
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-[20px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
          <input type="checkbox" {...form.register('isActive')} />
          Achievement dang active
        </label>
      </AdminFormModal>

      <ConfirmDialog
        confirmLabel="Xoa mem achievement"
        description={
          achievementToDelete
            ? `Achievement "${achievementToDelete.name}" se duoc chuyen sang isActive=false.`
            : ''
        }
        isSubmitting={isDeleting}
        onClose={() => setAchievementToDelete(null)}
        onConfirm={() => {
          void handleDelete();
        }}
        open={Boolean(achievementToDelete)}
        title="Xac nhan xoa achievement"
      />
    </div>
  );
}
