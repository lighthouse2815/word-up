import { useId, type FormEventHandler, type ReactNode } from 'react';

import { HandDrawnButton } from '../common/HandDrawnButton';
import { SimpleModal } from '../common/SimpleModal';

type AdminFormModalProps = {
  bodyClassName?: string;
  cancelLabel?: string;
  children: ReactNode;
  description?: string;
  disableSubmit?: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  open: boolean;
  panelClassName?: string;
  submitLabel: string;
  submittingLabel?: string;
  title: string;
};

export function AdminFormModal({
  bodyClassName,
  cancelLabel = 'Huy',
  children,
  description,
  disableSubmit,
  isSubmitting,
  onClose,
  onSubmit,
  open,
  panelClassName,
  submitLabel,
  submittingLabel,
  title,
}: AdminFormModalProps) {
  const formId = useId();

  return (
    <SimpleModal
      bodyClassName={bodyClassName}
      description={description}
      footer={
        <>
          <HandDrawnButton onClick={onClose} variant="secondary">
            {cancelLabel}
          </HandDrawnButton>
          <HandDrawnButton
            disabled={disableSubmit || isSubmitting}
            form={formId}
            type="submit"
          >
            {isSubmitting ? submittingLabel ?? 'Dang luu...' : submitLabel}
          </HandDrawnButton>
        </>
      }
      onClose={onClose}
      open={open}
      panelClassName={panelClassName}
      title={title}
    >
      <form className="space-y-5" id={formId} onSubmit={onSubmit}>
        {children}
      </form>
    </SimpleModal>
  );
}
