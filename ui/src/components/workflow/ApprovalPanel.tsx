'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Avatar } from '../data-display/Avatar';
import { Badge } from '../data-display/Badge';
import { Alert } from '../feedback/Alert';
import { FileList, type UploadedFileItem } from '../forms/FileUpload';
import { Textarea } from '../forms/Textarea';
import { Button } from '../primitives/Button';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ApprovalMetadataItem {
  label: string;
  value: ReactNode;
}

export interface ApprovalPanelProps {
  title: string;
  subtitle?: string;
  status: ApprovalStatus;
  requesterName: string;
  requesterRole?: string;
  requesterAvatar?: string | null;
  submittedAt?: string;
  metadata?: readonly ApprovalMetadataItem[];
  attachments?: readonly UploadedFileItem[];
  requireCommentOnReject?: boolean;
  isSubmitting?: boolean;
  resolvedNote?: string;
  onApprove: (comment: string) => void;
  onReject: (comment: string) => void;
  onPreviewAttachment?: (item: UploadedFileItem) => void;
  className?: string;
}

export function ApprovalPanel({
  title,
  subtitle,
  status,
  requesterName,
  requesterRole,
  requesterAvatar,
  submittedAt,
  metadata = [],
  attachments = [],
  requireCommentOnReject = true,
  isSubmitting = false,
  resolvedNote,
  onApprove,
  onReject,
  onPreviewAttachment,
  className,
}: ApprovalPanelProps) {
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState<string | undefined>(undefined);

  const handleReject = () => {
    if (requireCommentOnReject && !comment.trim()) {
      setCommentError('Please provide a reason before rejecting this request.');
      return;
    }
    setCommentError(undefined);
    onReject(comment.trim());
  };

  const handleApprove = () => {
    setCommentError(undefined);
    onApprove(comment.trim());
  };

  return (
    <div className={cn('overflow-hidden ui-raised min-w-0 rounded-2xl', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ui-line px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-ui-text">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-ui-muted">{subtitle}</p>}
        </div>
        <Badge
          dot
          variant={
            status === 'approved' ? 'success' : status === 'rejected' ? 'danger' : 'warning'
          }
        >
          {status === 'approved' ? 'Approved' : status === 'rejected' ? 'Rejected' : 'Pending Review'}
        </Badge>
      </div>

      <div className="space-y-4 p-5">
        {/* Requester */}
        <div className="flex items-center justify-between gap-3 rounded-lg border border-ui-line bg-ui-surface-subtle/70 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={requesterName} src={requesterAvatar} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ui-text">{requesterName}</p>
              {requesterRole && <p className="truncate text-xs text-ui-muted">{requesterRole}</p>}
            </div>
          </div>
          {submittedAt && <span className="shrink-0 text-xs text-ui-muted">{submittedAt}</span>}
        </div>

        {/* Key Details */}
        {metadata.length > 0 && (
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {metadata.map((item) => (
              <div key={item.label} className="rounded-lg border border-ui-line/80 px-3 py-2">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-ui-muted">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-ui-text">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {/* Attachments */}
        {attachments.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ui-muted">
              Supporting Documents
            </p>
            <FileList files={attachments} onPreview={onPreviewAttachment} />
          </div>
        )}

        {status === 'pending' ? (
          <Textarea
            label="Reviewer Comment"
            placeholder="Add approval notes or rejection reason…"
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (commentError) setCommentError(undefined);
            }}
            error={commentError}
            rows={3}
          />
        ) : (
          <Alert
            variant={status === 'approved' ? 'success' : 'danger'}
            title={status === 'approved' ? 'Request Approved' : 'Request Rejected'}
            description={resolvedNote ?? 'Decision has been recorded in the audit log.'}
          />
        )}
      </div>

      {status === 'pending' && (
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-ui-line bg-ui-surface-subtle px-5 py-3.5">
          <Button variant="danger" isLoading={isSubmitting} onClick={handleReject}>
            Reject Request
          </Button>
          <Button variant="primary" isLoading={isSubmitting} onClick={handleApprove}>
            Approve Request
          </Button>
        </div>
      )}
    </div>
  );
}
