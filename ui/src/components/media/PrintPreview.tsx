'use client';

import { Printer } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { Modal } from '../feedback/Modal';

export interface PrintPreviewProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function PrintPreview({ open, onClose, title = 'Print preview', children }: PrintPreviewProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="xl"
      className="ui-print-dialog"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button leftIcon={<Printer size={16} />} onClick={() => window.print()}>
            Print
          </Button>
        </>
      }
    >
      <div className="ui-print-content bg-white p-6 text-slate-950">{children}</div>
    </Modal>
  );
}
