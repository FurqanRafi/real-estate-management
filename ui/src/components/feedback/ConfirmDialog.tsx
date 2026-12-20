'use client';

import type { ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { Modal } from './Modal';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  children,
  onConfirm,
  onClose,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive,
  busy,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      size="sm"
      showCloseButton={false}
      closeOnBackdrop={!busy}
      closeOnEscape={!busy}
      footer={
        <>
          <Button size="sm" variant="outline" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            size="sm"
            variant={destructive ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={busy}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-sm leading-relaxed text-ui-muted">{children}</div>
    </Modal>
  );
}

export interface UnsavedChangesDialogProps {
  open: boolean;
  onDiscard: () => void;
  onCancel: () => void;
  busy?: boolean;
}

export function UnsavedChangesDialog({ open, onDiscard, onCancel, busy }: UnsavedChangesDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      busy={busy}
      title="Discard changes?"
      destructive
      onClose={onCancel}
      onConfirm={onDiscard}
      cancelLabel="Keep editing"
      confirmLabel="Discard"
    >
      Your changes will be lost if you leave without saving.
    </ConfirmDialog>
  );
}
