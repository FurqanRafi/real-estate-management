'use client';

import { useState } from 'react';
import {
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Heart,
  MapPin,
  Maximize2,
  ArrowUpRight,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar } from '../data-display/Avatar';
import { Badge, type BadgeVariant } from '../data-display/Badge';
import { Button } from '../primitives/Button';

export type PropertyListingStatus = 'for-sale' | 'for-lease' | 'under-offer' | 'sold';

export interface PropertyListing {
  id: string;
  title: string;
  address: string;
  city: string;
  price: number;
  pricePeriod?: 'total' | 'month' | 'year';
  status: PropertyListingStatus;
  propertyType: string;
  beds?: number;
  baths?: number;
  areaSqft: number;
  imageUrl?: string;
  verified?: boolean;
  featured?: boolean;
  agentName?: string;
  agentRole?: string;
  listedAgo?: string;
}

export interface PropertyCardProps {
  property: PropertyListing;
  saved?: boolean;
  defaultSaved?: boolean;
  onToggleSave?: (id: string, nextSaved: boolean) => void;
  onSelect?: (property: PropertyListing) => void;
  onScheduleTour?: (property: PropertyListing) => void;
  layout?: 'vertical' | 'horizontal';
  className?: string;
}

const STATUS_CONFIG: Record<PropertyListingStatus, { label: string; variant: BadgeVariant }> = {
  'for-sale': { label: 'For Sale', variant: 'info' },
  'for-lease': { label: 'For Lease', variant: 'default' },
  'under-offer': { label: 'Under Offer', variant: 'warning' },
  sold: { label: 'Sold', variant: 'success' },
};

function formatCompactCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function PropertyCard({
  property,
  saved: controlledSaved,
  defaultSaved = false,
  onToggleSave,
  onSelect,
  onScheduleTour,
  layout = 'vertical',
  className,
}: PropertyCardProps) {
  const [internalSaved, setInternalSaved] = useState(defaultSaved);
  const isSaved = controlledSaved !== undefined ? controlledSaved : internalSaved;
  const statusMeta = STATUS_CONFIG[property.status];

  const pricePerSqft =
    property.areaSqft > 0 && (!property.pricePeriod || property.pricePeriod === 'total')
      ? Math.round(property.price / property.areaSqft)
      : null;

  const toggleSave = () => {
    const next = !isSaved;
    if (controlledSaved === undefined) setInternalSaved(next);
    onToggleSave?.(property.id, next);
  };

  return (
    <article
      className={cn(
        'group flex overflow-hidden rounded-2xl border border-ui-line bg-ui-card text-ui-text ui-raised transition-all duration-200 hover:border-ui-primary/30 hover:shadow-[0_12px_28px_-10px_rgba(15,23,42,0.12)]',
        layout === 'horizontal' ? 'flex-col sm:flex-row' : 'flex-col',
        className,
      )}
    >
      {/* Architectural Media Header */}
      <div
        className={cn(
          'relative overflow-hidden bg-ui-surface-subtle',
          layout === 'horizontal' ? 'h-48 sm:h-auto sm:w-64 shrink-0' : 'h-46 w-full',
        )}
      >
        {property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={property.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-ui-surface-subtle">
            <svg
              viewBox="0 0 320 180"
              className="h-full w-full text-ui-primary/12"
              fill="none"
              aria-hidden="true"
            >
              <rect width="320" height="180" fill="currentColor" fillOpacity="0.22" />
              <path
                d="M36 156V74L112 42V156M112 88H198V156M198 62L276 38V156M20 156H300"
                stroke="currentColor"
                strokeWidth="2"
              />
              <rect x="54" y="84" width="16" height="18" stroke="currentColor" strokeWidth="1.5" />
              <rect x="80" y="84" width="16" height="18" stroke="currentColor" strokeWidth="1.5" />
              <rect x="54" y="114" width="16" height="18" stroke="currentColor" strokeWidth="1.5" />
              <rect x="80" y="114" width="16" height="18" stroke="currentColor" strokeWidth="1.5" />
              <rect x="218" y="72" width="18" height="22" stroke="currentColor" strokeWidth="1.5" />
              <rect x="244" y="72" width="18" height="22" stroke="currentColor" strokeWidth="1.5" />
              <rect x="218" y="106" width="18" height="22" stroke="currentColor" strokeWidth="1.5" />
              <rect x="244" y="106" width="18" height="22" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-ui-line/80 bg-ui-card/90 px-2.5 py-1 text-[11px] font-medium text-ui-text backdrop-blur-xs">
              <Building2 className="h-3.5 w-3.5 text-ui-secondary" />
              {property.propertyType}
            </div>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={statusMeta.variant} size="sm" className="bg-ui-card/95 backdrop-blur-xs">
            {statusMeta.label}
          </Badge>
          {property.verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-ui-line/80 bg-ui-card/95 px-2 py-0.5 text-[11px] font-medium text-ui-success backdrop-blur-xs">
              <CheckCircle2 className="h-3 w-3" />
              Verified
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSave}
          aria-label={isSaved ? 'Remove from saved properties' : 'Save property'}
          aria-pressed={isSaved}
          className={cn(
            'absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all cursor-pointer backdrop-blur-xs',
            isSaved
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-ui-line/80 bg-ui-card/90 text-ui-muted hover:text-ui-text',
          )}
        >
          <Heart className={cn('h-4 w-4', isSaved && 'fill-current')} />
        </button>
      </div>

      {/* Details Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xl font-bold tracking-tight text-ui-text tabular-nums">
              {formatCompactCurrency(property.price)}
              {property.pricePeriod === 'month' && (
                <span className="ml-1 text-xs font-normal text-ui-muted">/mo</span>
              )}
              {property.pricePeriod === 'year' && (
                <span className="ml-1 text-xs font-normal text-ui-muted">/yr</span>
              )}
            </p>
            {pricePerSqft !== null && (
              <span className="font-mono text-xs text-ui-muted tabular-nums">
                ${pricePerSqft.toLocaleString()}/sqft
              </span>
            )}
          </div>

          <h3 className="mt-1.5 truncate text-[15px] font-semibold text-ui-text">
            {property.title}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-ui-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-ui-muted" />
            <span className="truncate">
              {property.address}, {property.city}
            </span>
          </p>

          {/* Specs Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-ui-line/80 py-2.5 text-xs font-medium text-ui-text">
            {property.beds !== undefined && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <BedDouble className="h-3.5 w-3.5 text-ui-muted" />
                {property.beds} {property.beds === 1 ? 'Bed' : 'Beds'}
              </span>
            )}
            {property.baths !== undefined && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Bath className="h-3.5 w-3.5 text-ui-muted" />
                {property.baths} {property.baths === 1 ? 'Bath' : 'Baths'}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Maximize2 className="h-3.5 w-3.5 text-ui-muted" />
              {property.areaSqft.toLocaleString()} sqft
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-3">
          {property.agentName ? (
            <div className="flex min-w-0 items-center gap-2">
              <Avatar name={property.agentName} size="xs" status="online" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ui-text">{property.agentName}</p>
                <p className="truncate text-[11px] text-ui-muted">
                  {property.agentRole ?? property.listedAgo ?? 'Listing Advisor'}
                </p>
              </div>
            </div>
          ) : (
            <span className="text-xs text-ui-muted">{property.listedAgo ?? 'Updated today'}</span>
          )}

          <div className="flex shrink-0 items-center gap-1.5">
            {onScheduleTour && property.status !== 'sold' && (
              <Button size="sm" variant="outline" onClick={() => onScheduleTour(property)}>
                Book Tour
              </Button>
            )}
            {onSelect && (
              <Button
                size="sm"
                variant="primary"
                rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                onClick={() => onSelect(property)}
              >
                Inspect
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
