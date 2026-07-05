import { HandDrawnButton } from '../common/HandDrawnButton';
import { SimpleModal } from '../common/SimpleModal';

type ConfirmDialogProps = {
  confirmLabel?: string;
  description: string;
  isSubmitting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  open: boolean;
  title: string;
};

export function ConfirmDialog({
  confirmLabel = 'Xác nhận',
  description,
  isSubmitting,
  onClose,
  onConfirm,
  open,
  title,
}: ConfirmDialogProps) {
  return (
    <SimpleModal
      description={description}
      footer={
        <>
          <HandDrawnButton onClick={onClose} variant="secondary">
            Hủy
          </HandDrawnButton>
          <HandDrawnButton disabled={isSubmitting} onClick={onConfirm}>
            {isSubmitting ? 'Đang xử lý...' : confirmLabel}
          </HandDrawnButton>
        </>
      }
      onClose={onClose}
      open={open}
      title={title}
    >
      <p className="text-sm leading-7 text-[color:var(--ink)]/72">{description}</p>
    </SimpleModal>
  );
}
