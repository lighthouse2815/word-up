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
  useCreateTopicMutation,
  useDeleteTopicMutation,
  useGetTopicsQuery,
  useUpdateTopicMutation,
} from '../../features/topics/topicsApi';
import type { TopicSummary } from '../../types/responses';
import { getApiErrorMessage } from '../../utils/api-error';
import { formatDateTime } from '../../utils/date';

const topicSchema = z.object({
  name: z.string().trim().min(1, 'Tên chủ đề là bắt buộc.').max(120),
  description: z.string().trim().max(1000),
  iconUrl: z.string().trim().max(500),
  color: z.string().trim().max(50),
  level: z.string().trim().max(20),
  sortOrder: z
    .number()
    .int('Sort order phải là số nguyên.')
    .min(0, 'Sort order không được âm.'),
  isActive: z.boolean(),
});

type TopicFormValues = z.infer<typeof topicSchema>;

const inputClassName =
  'w-full rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] outline-none transition focus:border-[color:var(--ink)]/42 focus:ring-4 focus:ring-[color:var(--blue)]/28';
const textareaClassName = `${inputClassName} min-h-28 resize-y`;
const labelClassName = 'mb-2 block text-sm font-semibold text-[color:var(--ink)]';
const errorClassName = 'mt-2 text-sm text-rose-600';

function createDefaultTopicValues(): TopicFormValues {
  return {
    name: '',
    description: '',
    iconUrl: '',
    color: '',
    level: '',
    sortOrder: 0,
    isActive: true,
  };
}

function toOptionalString(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

const topicColumns: AdminTableColumn<TopicSummary>[] = [
  {
    id: 'topic',
    header: 'Topic',
    render: (topic) => (
      <div className="space-y-1">
        <p className="font-semibold text-[color:var(--ink)]">{topic.name}</p>
        <p className="text-xs text-[color:var(--ink)]/58">
          {topic.description ?? 'Không có mô tả.'}
        </p>
      </div>
    ),
  },
  {
    id: 'level',
    header: 'Level',
    render: (topic) => topic.level ?? '--',
  },
  {
    id: 'sortOrder',
    header: 'Sort',
    render: (topic) => topic.sortOrder,
  },
  {
    id: 'color',
    header: 'Color',
    render: (topic) =>
      topic.color ? (
        <span className="inline-flex items-center gap-2">
          <span
            className="h-4 w-4 rounded-full border border-[color:var(--line)]/28"
            style={{ backgroundColor: topic.color }}
          />
          {topic.color}
        </span>
      ) : (
        '--'
      ),
  },
  {
    id: 'status',
    header: 'Trạng thái',
    render: (topic) => (
      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          topic.isActive
            ? 'bg-[color:var(--green)]/34 text-[color:var(--ink)]'
            : 'bg-[color:var(--pink)]/34 text-[color:var(--ink)]'
        }`}
      >
        {topic.isActive ? 'Active' : 'Inactive'}
      </span>
    ),
  },
  {
    id: 'updatedAt',
    header: 'Updated',
    render: (topic) => formatDateTime(topic.updatedAt),
  },
];

export function AdminTopicsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<TopicSummary | null>(null);
  const [topicToDelete, setTopicToDelete] = useState<TopicSummary | null>(null);

  const { data: topics = [], error, isLoading, refetch } = useGetTopicsQuery();
  const [createTopic, { isLoading: isCreating }] = useCreateTopicMutation();
  const [updateTopic, { isLoading: isUpdating }] = useUpdateTopicMutation();
  const [deleteTopic, { isLoading: isDeleting }] = useDeleteTopicMutation();

  const form = useForm<TopicFormValues>({
    resolver: zodResolver(topicSchema),
    defaultValues: createDefaultTopicValues(),
  });

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    if (!editingTopic) {
      form.reset(createDefaultTopicValues());
      return;
    }

    form.reset({
      name: editingTopic.name,
      description: editingTopic.description ?? '',
      iconUrl: editingTopic.iconUrl ?? '',
      color: editingTopic.color ?? '',
      level: editingTopic.level ?? '',
      sortOrder: editingTopic.sortOrder,
      isActive: editingTopic.isActive,
    });
  }, [editingTopic, form, isModalOpen]);

  if (isLoading && topics.length === 0) {
    return (
      <PaperCard className="min-h-80">
        <LoadingState label="Đang tải danh sách chủ đề..." />
      </PaperCard>
    );
  }

  if (error && topics.length === 0) {
    return (
      <ErrorState
        title="Không tải được topic"
        description={getApiErrorMessage(error, 'Không thể lấy danh sách topic từ backend.')}
        actionLabel="Thử lại"
        onAction={() => {
          void refetch();
        }}
      />
    );
  }

  const filteredTopics = topics.filter((topic) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) {
      return true;
    }

    return (
      topic.name.toLowerCase().includes(normalizedSearch) ||
      (topic.description ?? '').toLowerCase().includes(normalizedSearch)
    );
  });

  const isSubmitting = isCreating || isUpdating;

  const handleOpenCreate = () => {
    setEditingTopic(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (topic: TopicSummary) => {
    setEditingTopic(topic);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTopic(null);
    form.reset(createDefaultTopicValues());
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      description: toOptionalString(values.description),
      iconUrl: toOptionalString(values.iconUrl),
      color: toOptionalString(values.color),
      level: toOptionalString(values.level),
      sortOrder: values.sortOrder,
      isActive: values.isActive,
    };

    try {
      if (editingTopic) {
        await updateTopic({ id: editingTopic.id, body: payload }).unwrap();
        toast.success('Đã cập nhật chủ đề.');
      } else {
        await createTopic(payload).unwrap();
        toast.success('Đã tạo chủ đề mới.');
      }

      handleCloseModal();
    } catch (submitError) {
      toast.error(getApiErrorMessage(submitError, 'Không thể lưu chủ đề lúc này.'));
    }
  });

  const handleDelete = async () => {
    if (!topicToDelete) {
      return;
    }

    try {
      await deleteTopic(topicToDelete.id).unwrap();
      toast.success('Đã xóa mềm chủ đề.');
      setTopicToDelete(null);
    } catch (deleteError) {
      toast.error(getApiErrorMessage(deleteError, 'Không thể xóa chủ đề lúc này.'));
    }
  };

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Topics
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          CRUD topic bằng admin API thật
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Trang này list từ <code>GET /topics</code> và mutate qua{' '}
          <code>POST/PATCH/DELETE /admin/topics</code>. Delete là soft delete từ
          backend, nên topic sẽ biến mất khỏi list công khai sau khi xóa.
        </p>
      </PaperCard>

      <PaperCard className="space-y-5 bg-white/90">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SearchInput
            label="Tìm topic"
            onChange={setSearchTerm}
            placeholder="Daily Life, Travel..."
            value={searchTerm}
          />
          <HandDrawnButton onClick={handleOpenCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Thêm chủ đề
          </HandDrawnButton>
        </div>

        <AdminTable
          columns={[
            ...topicColumns,
            {
              id: 'actions',
              header: 'Action',
              render: (topic) => (
                <div className="flex flex-wrap gap-2">
                  <HandDrawnButton
                    onClick={() => handleOpenEdit(topic)}
                    size="compact"
                    variant="secondary"
                  >
                    <PencilLine className="mr-2 h-4 w-4" />
                    Sửa
                  </HandDrawnButton>
                  <HandDrawnButton
                    onClick={() => setTopicToDelete(topic)}
                    size="compact"
                    variant="secondary"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Xóa
                  </HandDrawnButton>
                </div>
              ),
            },
          ]}
          emptyDescription="Không có topic nào khớp với từ khóa hiện tại."
          emptyTitle="Không tìm thấy topic"
          rowKey={(topic) => topic.id}
          rows={filteredTopics}
        />
      </PaperCard>

      <AdminFormModal
        description={
          editingTopic
            ? 'Chỉnh lại thông tin topic và lưu qua PATCH /admin/topics/:id.'
            : 'Tạo topic mới và gửi tới POST /admin/topics.'
        }
        disableSubmit={isSubmitting}
        isSubmitting={isSubmitting}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        open={isModalOpen}
        submitLabel={editingTopic ? 'Lưu thay đổi' : 'Tạo topic'}
        submittingLabel={editingTopic ? 'Đang cập nhật...' : 'Đang tạo...'}
        title={editingTopic ? 'Cập nhật topic' : 'Tạo topic mới'}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClassName} htmlFor="topic-name">
              Tên chủ đề
            </label>
            <input
              id="topic-name"
              className={inputClassName}
              {...form.register('name')}
            />
            {form.formState.errors.name ? (
              <p className={errorClassName}>{form.formState.errors.name.message}</p>
            ) : null}
          </div>

          <div className="md:col-span-2">
            <label className={labelClassName} htmlFor="topic-description">
              Mô tả
            </label>
            <textarea
              id="topic-description"
              className={textareaClassName}
              {...form.register('description')}
            />
            {form.formState.errors.description ? (
              <p className={errorClassName}>{form.formState.errors.description.message}</p>
            ) : null}
          </div>

          <div>
            <label className={labelClassName} htmlFor="topic-iconUrl">
              Icon URL
            </label>
            <input
              id="topic-iconUrl"
              className={inputClassName}
              {...form.register('iconUrl')}
            />
            {form.formState.errors.iconUrl ? (
              <p className={errorClassName}>{form.formState.errors.iconUrl.message}</p>
            ) : null}
          </div>

          <div>
            <label className={labelClassName} htmlFor="topic-color">
              Color
            </label>
            <input
              id="topic-color"
              className={inputClassName}
              placeholder="#FFE89A"
              {...form.register('color')}
            />
            {form.formState.errors.color ? (
              <p className={errorClassName}>{form.formState.errors.color.message}</p>
            ) : null}
          </div>

          <div>
            <label className={labelClassName} htmlFor="topic-level">
              Level
            </label>
            <input
              id="topic-level"
              className={inputClassName}
              placeholder="A1, A2..."
              {...form.register('level')}
            />
            {form.formState.errors.level ? (
              <p className={errorClassName}>{form.formState.errors.level.message}</p>
            ) : null}
          </div>

          <div>
            <label className={labelClassName} htmlFor="topic-sortOrder">
              Sort order
            </label>
            <input
              id="topic-sortOrder"
              className={inputClassName}
              min={0}
              step={1}
              type="number"
              {...form.register('sortOrder', { valueAsNumber: true })}
            />
            {form.formState.errors.sortOrder ? (
              <p className={errorClassName}>{form.formState.errors.sortOrder.message}</p>
            ) : null}
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-[20px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/72 px-4 py-3 text-sm font-semibold text-[color:var(--ink)]">
          <input type="checkbox" {...form.register('isActive')} />
          Topic đang active
        </label>
      </AdminFormModal>

      <ConfirmDialog
        confirmLabel="Xóa mềm chủ đề"
        description={
          topicToDelete
            ? `Topic "${topicToDelete.name}" sẽ bị chuyển sang isActive=false ở backend.`
            : ''
        }
        isSubmitting={isDeleting}
        onClose={() => setTopicToDelete(null)}
        onConfirm={() => {
          void handleDelete();
        }}
        open={Boolean(topicToDelete)}
        title="Xác nhận xóa topic"
      />
    </div>
  );
}
