'use client';

import { useState } from 'react';
import { CalendarCheck2, Clock, MapPin, Phone, Video } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar } from '../data-display/Avatar';
import { Badge } from '../data-display/Badge';
import { Input } from '../forms/Input';
import { Button } from '../primitives/Button';

export type TourMode = 'in-person' | 'video';

export interface TourDateOption {
  id: string;
  dayShort: string;
  dateNumber: string;
  monthShort: string;
  fullLabel: string;
}

export interface PropertyTourSchedulerProps {
  propertyTitle: string;
  propertyAddress?: string;
  agentName?: string;
  agentTitle?: string;
  dates?: readonly TourDateOption[];
  timeSlots?: readonly string[];
  onBookTour?: (booking: {
    mode: TourMode;
    date: TourDateOption;
    timeSlot: string;
    visitorName: string;
    visitorPhone: string;
  }) => void;
  className?: string;
}

const DEFAULT_DATES: TourDateOption[] = [
  { id: 'd1', dayShort: 'Mon', dateNumber: '07', monthShort: 'Dec', fullLabel: 'Mon, Dec 7' },
  { id: 'd2', dayShort: 'Tue', dateNumber: '08', monthShort: 'Dec', fullLabel: 'Tue, Dec 8' },
  { id: 'd3', dayShort: 'Wed', dateNumber: '09', monthShort: 'Dec', fullLabel: 'Wed, Dec 9' },
  { id: 'd4', dayShort: 'Thu', dateNumber: '10', monthShort: 'Dec', fullLabel: 'Thu, Dec 10' },
  { id: 'd5', dayShort: 'Fri', dateNumber: '11', monthShort: 'Dec', fullLabel: 'Fri, Dec 11' },
];

const DEFAULT_SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:15 PM', '05:30 PM'];

export function PropertyTourScheduler({
  propertyTitle,
  propertyAddress,
  agentName = 'Zara Siddiqui',
  agentTitle = 'Senior Listing Partner',
  dates = DEFAULT_DATES,
  timeSlots = DEFAULT_SLOTS,
  onBookTour,
  className,
}: PropertyTourSchedulerProps) {
  const [mode, setMode] = useState<TourMode>('in-person');
  const [selectedDateId, setSelectedDateId] = useState(dates[0]?.id ?? '');
  const [selectedSlot, setSelectedSlot] = useState(timeSlots[1] ?? timeSlots[0] ?? '');
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');

  const activeDate = dates.find((d) => d.id === selectedDateId) ?? dates[0];

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-ui-line bg-ui-card ui-raised',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-line px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-ui-text">Schedule Private Showing</h3>
          <p className="mt-0.5 text-xs text-ui-muted">
            {propertyTitle}
            {propertyAddress ? ` • ${propertyAddress}` : ''}
          </p>
        </div>
        <Badge variant="success" dot size="sm">
          Instant Confirmation
        </Badge>
      </div>

      <div className="space-y-4 p-5">
        {/* Tour Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-ui-line bg-ui-surface-subtle p-1">
          <button
            type="button"
            onClick={() => setMode('in-person')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer',
              mode === 'in-person'
                ? 'bg-ui-card text-ui-text shadow-2xs'
                : 'text-ui-muted hover:text-ui-text',
            )}
          >
            <MapPin className="h-3.5 w-3.5 text-ui-secondary" />
            In-Person Tour
          </button>
          <button
            type="button"
            onClick={() => setMode('video')}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer',
              mode === 'video'
                ? 'bg-ui-card text-ui-text shadow-2xs'
                : 'text-ui-muted hover:text-ui-text',
            )}
          >
            <Video className="h-3.5 w-3.5 text-ui-secondary" />
            Live Video Tour
          </button>
        </div>

        {/* Date Strip */}
        <div>
          <span className="mb-2 block text-xs font-medium text-ui-muted">Select Date</span>
          <div className="grid grid-cols-5 gap-2">
            {dates.map((d) => {
              const selected = d.id === selectedDateId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDateId(d.id)}
                  className={cn(
                    'flex flex-col items-center rounded-xl border py-2.5 transition-all cursor-pointer',
                    selected
                      ? 'border-ui-primary bg-ui-primary text-ui-primary-foreground shadow-xs'
                      : 'border-ui-line bg-ui-card text-ui-text hover:border-ui-primary/40',
                  )}
                >
                  <span className={cn('text-[10px] uppercase', selected ? 'opacity-80' : 'text-ui-muted')}>
                    {d.dayShort}
                  </span>
                  <span className="mt-0.5 font-mono text-base font-bold tabular-nums">
                    {d.dateNumber}
                  </span>
                  <span className={cn('text-[10px]', selected ? 'opacity-80' : 'text-ui-muted')}>
                    {d.monthShort}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <span className="mb-2 flex items-center gap-1.5 text-xs font-medium text-ui-muted">
            <Clock className="h-3.5 w-3.5" /> Available Slots
          </span>
          <div className="flex flex-wrap gap-2">
            {timeSlots.map((slot) => {
              const active = slot === selectedSlot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    'rounded-xl border px-3 py-1.5 font-mono text-xs font-medium transition-all cursor-pointer tabular-nums',
                    active
                      ? 'border-ui-secondary bg-ui-secondary/10 font-semibold text-ui-secondary'
                      : 'border-ui-line bg-ui-card text-ui-text hover:border-ui-primary/35',
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Floating Label Visitor Inputs */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Client Full Name"
            placeholder="e.g. Bilal Ahmed"
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
          />
          <Input
            label="Direct Phone"
            type="tel"
            placeholder="+1 (555) 234-5678"
            leftIcon={<Phone className="h-3.5 w-3.5" />}
            value={visitorPhone}
            onChange={(e) => setVisitorPhone(e.target.value)}
          />
        </div>

        {/* Agent + Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ui-line bg-ui-surface-subtle/60 p-3">
          <div className="flex items-center gap-2.5">
            <Avatar name={agentName} size="sm" status="online" />
            <div>
              <p className="text-xs font-semibold text-ui-text">{agentName}</p>
              <p className="text-[11px] text-ui-muted">{agentTitle}</p>
            </div>
          </div>

          <Button
            size="sm"
            variant="primary"
            leftIcon={<CalendarCheck2 className="h-4 w-4" />}
            onClick={() => {
              if (!activeDate) return;
              onBookTour?.({
                mode,
                date: activeDate,
                timeSlot: selectedSlot,
                visitorName: visitorName.trim() || 'Prospective Buyer',
                visitorPhone: visitorPhone.trim() || 'On file',
              });
            }}
          >
            Confirm {activeDate?.monthShort} {activeDate?.dateNumber}, {selectedSlot}
          </Button>
        </div>
      </div>
    </div>
  );
}
