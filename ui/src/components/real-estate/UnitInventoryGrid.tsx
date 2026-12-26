'use client';

import { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock, KeyRound } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Badge } from '../data-display/Badge';
import { Button } from '../primitives/Button';

export type UnitAvailabilityStatus = 'available' | 'reserved' | 'sold' | 'leased';

export interface BuildingUnit {
  id: string;
  unitNumber: string;
  floor: number;
  layout: string;
  areaSqft: number;
  price: number;
  facing?: string;
  status: UnitAvailabilityStatus;
}

export interface UnitInventoryGridProps {
  projectName: string;
  towerName?: string;
  units: readonly BuildingUnit[];
  onReserveUnit?: (unit: BuildingUnit) => void;
  onInspectUnit?: (unit: BuildingUnit) => void;
  className?: string;
}

const UNIT_STATUS_META: Record<
  UnitAvailabilityStatus,
  { label: string; cell: string; dot: string; badge: 'success' | 'warning' | 'default' | 'info' }
> = {
  available: {
    label: 'Available',
    cell: 'border-emerald-500/35 bg-emerald-500/8 text-ui-text hover:border-emerald-600 hover:bg-emerald-500/14',
    dot: 'bg-emerald-500',
    badge: 'success',
  },
  reserved: {
    label: 'Reserved',
    cell: 'border-amber-500/35 bg-amber-500/8 text-ui-text hover:border-amber-600 hover:bg-amber-500/14',
    dot: 'bg-amber-500',
    badge: 'warning',
  },
  leased: {
    label: 'Leased',
    cell: 'border-blue-500/30 bg-blue-500/8 text-ui-text hover:border-blue-600',
    dot: 'bg-blue-500',
    badge: 'info',
  },
  sold: {
    label: 'Sold',
    cell: 'border-ui-line bg-ui-surface-subtle/70 text-ui-muted',
    dot: 'bg-slate-400',
    badge: 'default',
  },
};

export function UnitInventoryGrid({
  projectName,
  towerName = 'Tower A',
  units,
  onReserveUnit,
  onInspectUnit,
  className,
}: UnitInventoryGridProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | UnitAvailabilityStatus>('all');
  const [selectedId, setSelectedId] = useState<string>(units[0]?.id ?? '');

  const counts = useMemo(() => {
    const acc = { available: 0, reserved: 0, leased: 0, sold: 0 };
    for (const u of units) acc[u.status] += 1;
    return acc;
  }, [units]);

  const floors = useMemo(() => {
    const map = new Map<number, BuildingUnit[]>();
    for (const u of units) {
      if (statusFilter !== 'all' && u.status !== statusFilter) continue;
      const list = map.get(u.floor) ?? [];
      list.push(u);
      map.set(u.floor, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
  }, [units, statusFilter]);

  const selectedUnit = useMemo(() => {
    const visible = floors.flatMap(([, list]) => list);
    return visible.find((unit) => unit.id === selectedId) ?? visible[0] ?? null;
  }, [floors, selectedId]);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-ui-line bg-ui-card ui-raised',
        className,
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-line px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-ui-primary/8 text-ui-primary">
            <Building2 className="h-4.5 w-4.5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ui-text">
              {projectName} — {towerName}
            </h3>
            <p className="text-xs text-ui-muted">
              Interactive floorplate &amp; unit stacking plan ({units.length} total units)
            </p>
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
              statusFilter === 'all'
                ? 'border-ui-primary bg-ui-primary text-ui-primary-foreground'
                : 'border-ui-line bg-ui-card text-ui-muted hover:text-ui-text',
            )}
          >
            All ({units.length})
          </button>
          {(Object.keys(UNIT_STATUS_META) as UnitAvailabilityStatus[]).map((st) => {
            const meta = UNIT_STATUS_META[st];
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-ui-primary bg-ui-primary text-ui-primary-foreground'
                    : 'border-ui-line bg-ui-card text-ui-muted hover:text-ui-text',
                )}
              >
                <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                {meta.label} ({counts[st]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid + Side Inspector */}
      <div className="grid divide-y divide-ui-line lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        <div className="space-y-3 p-5 lg:col-span-2">
          {floors.length === 0 ? (
            <p className="py-8 text-center text-sm text-ui-muted">
              No units match the selected availability filter.
            </p>
          ) : (
            floors.map(([floorNum, floorUnits]) => (
              <div key={floorNum} className="flex items-center gap-3">
                <div className="w-16 shrink-0 font-mono text-xs font-semibold text-ui-muted tabular-nums">
                  FL {String(floorNum).padStart(2, '0')}
                </div>
                <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
                  {floorUnits.map((unit) => {
                    const meta = UNIT_STATUS_META[unit.status];
                    const isSelected = selectedUnit?.id === unit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(unit.id);
                          onInspectUnit?.(unit);
                        }}
                        className={cn(
                          'flex flex-col rounded-xl border px-3 py-2 text-left transition-all cursor-pointer',
                          meta.cell,
                          isSelected && 'ring-2 ring-ui-secondary ring-offset-1 ring-offset-ui-card',
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-xs font-semibold tabular-nums">
                            #{unit.unitNumber}
                          </span>
                          <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                        </div>
                        <span className="mt-0.5 truncate text-[11px] text-ui-muted">
                          {unit.layout} • {unit.areaSqft.toLocaleString()} sf
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Unit Inspector Panel */}
        {selectedUnit && (
          <div className="flex flex-col justify-between bg-ui-surface-subtle/40 p-5">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-ui-muted">
                    Floor {selectedUnit.floor} • {towerName}
                  </span>
                  <h4 className="mt-0.5 text-lg font-bold text-ui-text">
                    Unit #{selectedUnit.unitNumber}
                  </h4>
                </div>
                <Badge variant={UNIT_STATUS_META[selectedUnit.status].badge} dot>
                  {UNIT_STATUS_META[selectedUnit.status].label}
                </Badge>
              </div>

              <div className="rounded-xl border border-ui-line bg-ui-card p-3.5">
                <p className="text-xs text-ui-muted">Asking Price</p>
                <p className="mt-0.5 text-2xl font-bold tracking-tight text-ui-text tabular-nums">
                  ${selectedUnit.price.toLocaleString()}
                </p>
                <p className="mt-0.5 font-mono text-xs text-ui-muted tabular-nums">
                  {selectedUnit.areaSqft > 0 ? `$${Math.round(selectedUnit.price / selectedUnit.areaSqft).toLocaleString()} / sqft` : '\u2014'}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-ui-line bg-ui-card p-2.5">
                  <dt className="text-ui-muted">Configuration</dt>
                  <dd className="mt-0.5 font-semibold text-ui-text">{selectedUnit.layout}</dd>
                </div>
                <div className="rounded-xl border border-ui-line bg-ui-card p-2.5">
                  <dt className="text-ui-muted">Carpet Area</dt>
                  <dd className="mt-0.5 font-semibold text-ui-text tabular-nums">
                    {selectedUnit.areaSqft.toLocaleString()} sqft
                  </dd>
                </div>
                {selectedUnit.facing && (
                  <div className="col-span-2 rounded-xl border border-ui-line bg-ui-card p-2.5">
                    <dt className="text-ui-muted">Orientation / View</dt>
                    <dd className="mt-0.5 font-semibold text-ui-text">{selectedUnit.facing}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="mt-5 pt-3 border-t border-ui-line">
              {selectedUnit.status === 'available' ? (
                <Button
                  fullWidth
                  variant="primary"
                  leftIcon={<KeyRound className="h-4 w-4" />}
                  onClick={() => onReserveUnit?.(selectedUnit)}
                >
                  Hold / Reserve Unit #{selectedUnit.unitNumber}
                </Button>
              ) : selectedUnit.status === 'reserved' ? (
                <Button fullWidth variant="outline" disabled leftIcon={<Clock className="h-4 w-4" />}>
                  Unit Currently on Hold
                </Button>
              ) : (
                <Button fullWidth variant="outline" disabled leftIcon={<CheckCircle2 className="h-4 w-4" />}>
                  {selectedUnit.status === 'leased' ? 'Active Lease in Place' : 'Unit Sold & Closed'}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
