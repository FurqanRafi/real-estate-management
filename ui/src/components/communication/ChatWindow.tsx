'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, CheckCheck, Paperclip, Send } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar, type AvatarStatus } from '../data-display/Avatar';
import { Badge } from '../data-display/Badge';
import { Button } from '../primitives/Button';

export interface ChatMessage {
  id: string;
  senderName: string;
  senderAvatar?: string | null;
  content: string;
  timestamp: string;
  isOwn: boolean;
  status?: 'sending' | 'sent' | 'read';
  attachmentName?: string;
}

export interface ChatWindowProps {
  recipientName: string;
  recipientRole?: string;
  recipientAvatar?: string | null;
  recipientStatus?: AvatarStatus;
  messages: readonly ChatMessage[];
  onSendMessage: (text: string) => void;
  onAttachClick?: () => void;
  isTyping?: boolean;
  placeholder?: string;
  height?: number;
  headerActions?: ReactNode;
  className?: string;
}

export function ChatWindow({
  recipientName,
  recipientRole,
  recipientAvatar,
  recipientStatus = 'online',
  messages,
  onSendMessage,
  onAttachClick,
  isTyping = false,
  placeholder = 'Write a message… (Enter to send, Shift+Enter for new line)',
  height = 420,
  headerActions,
  className,
}: ChatWindowProps) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, isTyping]);

  const send = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(trimmed);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border border-ui-line bg-ui-card ui-raised',
        className,
      )}
      style={{ height }}
    >
      {/* Clean Modern SaaS Header */}
      <div className="flex items-center justify-between gap-3 border-b border-ui-line bg-ui-card px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={recipientName} src={recipientAvatar} size="sm" status={recipientStatus} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-ui-text">{recipientName}</p>
              {recipientRole && (
                <Badge size="sm" variant="default">
                  {recipientRole}
                </Badge>
              )}
            </div>
            <p className="text-[11px] capitalize text-ui-muted">
              {isTyping ? 'Typing a reply…' : recipientStatus}
            </p>
          </div>
        </div>
        {headerActions && <div className="flex shrink-0 items-center gap-1.5">{headerActions}</div>}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-ui-surface-subtle/45 p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn('flex items-end gap-2.5', msg.isOwn ? 'justify-end' : 'justify-start')}
          >
            {!msg.isOwn && (
              <Avatar name={msg.senderName} src={msg.senderAvatar} size="xs" />
            )}

            <div
              className={cn(
                'max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-2xs',
                msg.isOwn
                  ? 'rounded-br-sm bg-ui-primary text-ui-primary-foreground'
                  : 'rounded-bl-sm border border-ui-line bg-ui-card text-ui-text',
              )}
            >
              {!msg.isOwn && (
                <p className="mb-0.5 text-[11px] font-semibold text-ui-secondary">
                  {msg.senderName}
                </p>
              )}
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              {msg.attachmentName && (
                <div
                  className={cn(
                    'mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium',
                    msg.isOwn
                      ? 'bg-white/15 text-ui-primary-foreground'
                      : 'border border-ui-line bg-ui-surface-subtle text-ui-text',
                  )}
                >
                  <Paperclip className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{msg.attachmentName}</span>
                </div>
              )}
              <div
                className={cn(
                  'mt-1 flex items-center justify-end gap-1 text-[10px]',
                  msg.isOwn ? 'text-ui-primary-foreground/70' : 'text-ui-muted',
                )}
              >
                <span>{msg.timestamp}</span>
                {msg.isOwn && msg.status && (
                  <span className="inline-flex items-center gap-0.5 capitalize">
                    {msg.status === 'read' ? (
                      <CheckCheck className="h-3 w-3" />
                    ) : (
                      <Check className="h-3 w-3" />
                    )}
                    {msg.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-ui-muted">
            <Avatar name={recipientName} src={recipientAvatar} size="xs" />
            <span className="rounded-xl border border-ui-line bg-ui-card px-3 py-1.5">
              {recipientName} is typing…
            </span>
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="flex items-end gap-2 border-t border-ui-line bg-ui-card p-3">
        {onAttachClick && (
          <Button
            size="sm"
            variant="ghost"
            type="button"
            onClick={onAttachClick}
            aria-label="Attach document"
            className="px-2.5"
          >
            <Paperclip className="h-4 w-4 text-ui-muted" />
          </Button>
        )}
        <textarea
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Message input"
          className="max-h-28 flex-1 resize-none rounded-xl border border-ui-line bg-ui-surface-subtle/50 px-3.5 py-2 text-sm text-ui-text placeholder:text-ui-muted/65 transition-all focus:border-ui-primary focus:bg-ui-card focus:outline-none focus:ring-4 focus:ring-ui-primary/12"
        />
        <Button size="sm" variant="primary" disabled={!draft.trim()} onClick={send}>
          <Send className="h-3.5 w-3.5" />
          Send
        </Button>
      </div>
    </div>
  );
}
