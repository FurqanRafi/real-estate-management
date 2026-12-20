'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, DollarSign } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar } from '../data-display/Avatar';
import { Badge } from '../data-display/Badge';

export type DealPipelineStage = 'lead' | 'tour' | 'offer' | 'escrow' | 'closed';

export interface RealEstateDealItem {
  id: string;
  buyerName: string;
  propertyTitle: string;
  unitOrCode?: string;
  value: number;
  stage: DealPipelineStage;
  probability: number;
  agentName: string;
  updatedAgo: string;
}

export interface DealPipelineBoardProps {
  deals: readonly RealEstateDealItem[];
  onStageChange?: (dealId: string, nextStage: DealPipelineStage) => void;
  className?: string;
}

const STAGES: { id: DealPipelineStage; label: string; dot: string }[] = [
  { id: 'lead', label: 'Qualified Lead', dot: 'bg-slate-400' },
  { id: 'tour', label: 'Site Visit', dot: 'bg-blue-500' },
  { id: 'offer', label: 'Offer Submitted', dot: 'bg-amber-500' },
  { id: 'escrow', label: 'In Escrow', dot: 'bg-indigo-500' },
  { id: 'closed', label: 'Closed Won', dot: 'bg-emerald-500' },
];

function formatCompactDeal(val: number): string {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${Math.round(val / 1_000)}K`;
  return `$${val}`;
}

export function DealPipelineBoard({
  deals: initialDeals,
  onStageChange,
  className,
}: DealPipelineBoardProps) {
  const [items, setItems] = useState<RealEstateDealItem[]>(() => [...initialDeals]);

  const advanceDeal = (dealId: string) => {
    setItems((prev) =>
      prev.map((d) => {
        if (d.id !== dealId) return d;
        const idx = STAGES.findIndex((s) => s.id === d.stage);
        if (idx < 0 || idx >= STAGES.length - 1) return d;
        const nextStage = STAGES[idx + 1].id;
        const nextProb = nextStage === 'closed' ? 100 : Math.min(95, d.probability + 20);
        onStageChange?.(dealId, nextStage);
        return { ...d, stage: nextStage, probability: nextProb, updatedAgo: 'Just now' };
      }),
    );
  };

  const totalPipelineVolume = useMemo(
    () => items.reduce((sum, item) => sum + item.value, 0),
    [items],
  );

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-ui-line bg-ui-card ui-raised',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-ui-primary/8 text-ui-primary">
            <DollarSign className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ui-text">Acquisition &amp; Brokerage Deal Pipeline</h3>
            <p className="text-xs text-ui-muted">
              Click the stage advance arrow on any deal card to progress it toward closing
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" size="sm">
            {items.length} Active Deals
          </Badge>
          <Badge variant="success" size="sm">
            Volume: {formatCompactDeal(totalPipelineVolume)}
          </Badge>
        </div>
      </div>

      <div className="overflow-x-auto p-4">
        <div className="grid min-w-[980px] grid-cols-5 gap-3">
          {STAGES.map((stage, stageIdx) => {
            const stageDeals = items.filter((d) => d.stage === stage.id);
            const stageSum = stageDeals.reduce((s, d) => s + d.value, 0);
            const isFinal = stageIdx === STAGES.length - 1;

            return (
              <div
                key={stage.id}
                className="flex min-h-72 flex-col rounded-xl border border-ui-line bg-ui-surface-subtle/55 p-2.5"
              >
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className={cn('h-2 w-2 rounded-full', stage.dot)} />
                    <span className="text-xs font-semibold text-ui-text">{stage.label}</span>
                    <span className="rounded-full bg-ui-card px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ui-muted tabular-nums">
                      {stageDeals.length}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-ui-muted tabular-nums">
                    {formatCompactDeal(stageSum)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="flex flex-col justify-between rounded-xl border border-ui-line bg-ui-card p-3 shadow-2xs transition-all hover:border-ui-primary/30"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1.5">
                          <p className="text-xs font-semibold text-ui-text">{deal.buyerName}</p>
                          <span className="font-mono text-xs font-bold text-ui-text tabular-nums">
                            {formatCompactDeal(deal.value)}
                          </span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-ui-muted">
                          <Building2 className="h-3 w-3 shrink-0" />
                          <span className="truncate">{deal.propertyTitle}</span>
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-ui-line/70 pt-2">
                        <div className="flex items-center gap-1.5">
                          <Avatar name={deal.agentName} size="xs" />
                          <span className="font-mono text-[10px] text-ui-muted tabular-nums">
                            {deal.probability}%
                          </span>
                        </div>

                        {!isFinal ? (
                          <button
                            type="button"
                            onClick={() => advanceDeal(deal.id)}
                            title={`Move to ${STAGES[stageIdx + 1].label}`}
                            className="inline-flex items-center gap-1 rounded-md border border-ui-line bg-ui-surface-subtle px-2 py-0.5 text-[10px] font-semibold text-ui-text transition-colors hover:border-ui-primary hover:bg-ui-primary hover:text-ui-primary-foreground cursor-pointer"
                          >
                            Next <ArrowRight className="h-2.5 w-2.5" />
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-ui-success">
                            <CheckCircle2 className="h-3 w-3" /> Closed
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
