'use client';

import { useId } from 'react';
import {
  GalleryHorizontal,
  LayoutGrid,
  MousePointer2,
  PanelsTopLeft,
  TextCursorInput,
} from 'lucide-react';
import { cn, Card } from '@repo/ui';
import { ActionDemos, DataDemos, FeedbackDemos, InputDemos, MediaDemos } from './CollectionDemos';

export const collections = [
  {
    id: 'inputs',
    label: 'Inputs',
    icon: TextCursorInput,
    color: 'blue',
    names: [
      'CurrencyInput',
      'AreaInput',
      'NumberInput',
      'PercentageInput',
      'RangeSlider',
      'PhoneInput',
      'PasswordInput',
      'OTPInput',
      'TagInput',
      'ColorPicker',
      'TimePicker',
      'LocationPicker',
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    icon: MousePointer2,
    color: 'purple',
    names: ['CommandPalette', 'Popover', 'ContextMenu', 'CopyButton'],
  },
  {
    id: 'data',
    label: 'Data tools',
    icon: LayoutGrid,
    color: 'aqua',
    names: [
      'ViewToggle',
      'SavedFilters',
      'ColumnVisibilityMenu',
      'BulkActionBar',
      'EditableCell',
      'KanbanBoard',
      'TreeView',
    ],
  },
  {
    id: 'media',
    label: 'Media',
    icon: GalleryHorizontal,
    color: 'orange',
    names: ['ImageUploader', 'ImageGallery', 'PrintPreview'],
  },
  {
    id: 'states',
    label: 'Feedback',
    icon: PanelsTopLeft,
    color: 'pink',
    names: ['ConfirmDialog', 'UnsavedChangesDialog', 'ErrorState', 'PageLoader'],
  },
] as const;

export type Collection = (typeof collections)[number]['id'];

/** A small stack of isometric tiles, drawn locally so it scales with the banner. */
function TileArt() {
  const uid = useId();
  const fill = (name: string) => 'url(#' + uid + name + ')';
  return (
    <svg aria-hidden="true" viewBox="0 0 390 180" className="library-art" fill="none">
      <defs>
        <linearGradient id={uid + 'face'} x2=".85" y2=".95">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--ui-secondary) 16%, white)" />
        </linearGradient>
        <linearGradient id={uid + 'edge'}>
          <stop stopColor="var(--ui-surface-subtle)" />
          <stop offset=".16" stopColor="#fff" />
          <stop offset=".48" stopColor="var(--ui-card)" />
          <stop offset=".52" stopColor="var(--ui-line)" />
          <stop offset="1" stopColor="var(--ui-bg)" />
        </linearGradient>
        <linearGradient id={uid + 'blue'} x2=".8" y2=".75">
          <stop stopColor="color-mix(in srgb, var(--ui-secondary) 20%, white)" />
          <stop offset=".47" stopColor="color-mix(in srgb, var(--ui-secondary) 57%, white)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--ui-secondary) 83%, white)" />
        </linearGradient>
        <linearGradient id={uid + 'blueEdge'}>
          <stop stopColor="color-mix(in srgb, var(--ui-secondary) 30%, white)" />
          <stop offset=".48" stopColor="color-mix(in srgb, var(--ui-secondary) 70%, white)" />
          <stop offset=".52" stopColor="color-mix(in srgb, var(--ui-secondary) 98%, white)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--ui-secondary) 46%, white)" />
        </linearGradient>
        <filter id={uid + 'shadow'} x="-60%" y="-70%" width="240%" height="270%">
          <feDropShadow dx="8" dy="13" stdDeviation="8" floodColor="var(--ui-primary)" floodOpacity=".24" />
        </filter>
        <path
          id={uid + 'top'}
          d="M-63 -6 -11 -34Q0 -40 11 -34L63 -6Q74 0 63 6L11 34Q0 40 -11 34L-63 6Q-74 0 -63 -6Z"
        />
        <path
          id={uid + 'wall'}
          d="M-68.5 0V14Q-68.5 18 -63 21L-11 49Q0 55 11 49L63 21Q68.5 18 68.5 14V0Z"
        />
      </defs>
      <g stroke="color-mix(in srgb, var(--ui-secondary) 34%, white)" opacity=".52" strokeWidth="1" strokeLinejoin="round">
        <path d="M0 152 184 53 350 142M15 175 197 77 377 174M62 60 277 176M120 177 369 44M272 112 389 49" />
        <path d="M32 95 150 157 346 52M96 6 355 145M49 111 236 11" stroke="white" strokeWidth="2" />
      </g>
      {[
        [282, 66, 0.83, 0],
        [283, 46, 0.52, 1],
        [105, 101, 0.85, 0],
        [129, 78, 0.57, 1],
        [209, 117, 1, 0],
        [209, 96, 0.97, 1],
        [209, 70, 1, 0],
      ].map(([x, y, k, blue], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'} filter={fill('shadow')}>
          <use href={'#' + uid + 'wall'} fill={fill(blue ? 'blueEdge' : 'edge')} />
          <use
            href={'#' + uid + 'top'}
            fill={fill(blue ? 'blue' : 'face')}
            stroke="#ffffffbb"
            strokeWidth="1.4"
          />
        </g>
      ))}
      <g transform="translate(209 69)" fill={fill('blue')} stroke="color-mix(in srgb, var(--ui-secondary) 78%, white)" strokeWidth=".4">
        <path d="M-3 -14Q0 -16 3 -14L25 -2Q28 0 25 2L3 14Q0 16 -3 14L-25 2Q-28 0 -25 -2Z" />
        <path d="M-26 7 -3 19Q0 21 3 19L26 7V11L3 23Q0 25 -3 23L-26 11Z" />
      </g>
    </svg>
  );
}

export function Library({
  collection,
  change,
  openPalette,
  demo,
}: {
  demo?: string;
  collection: Collection;
  change: (id: Collection) => void;
  openPalette: () => void;
}) {
  return (
    <>
      <Card className="library-banner relative flex items-center overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-[clamp(1.6rem,2.5vw,2.2rem)] leading-tight font-semibold tracking-[-0.045em]">
            Component library
          </h1>
          <p className="mt-2 text-sm text-ui-muted">30 reusable components across 5 collections</p>
        </div>
        <TileArt />
      </Card>
      <div className="collection-tabs" role="group" aria-label="Component collections">
        {collections.map(({ id, label, icon: Icon, color, names }) => (
          <button
            key={id}
            type="button"
            onClick={() => change(id)}
            aria-pressed={collection === id}
            className={cn('collection-tab', id === collection ? 'ui-active' : 'ui-raised')}
          >
            <span className={'collection-icon tone-' + color}>
              <Icon size={20} strokeWidth={1.8} />
            </span>
            <span className="text-left text-sm font-semibold tracking-tight">
              {label}
              <small className="mt-0.5 block text-xs font-normal tracking-normal text-ui-muted">
                {names.length} components
              </small>
            </span>
          </button>
        ))}
      </div>
      {collection === 'inputs' && <InputDemos />}
      {collection === 'actions' && <ActionDemos openPalette={openPalette} />}
      {collection === 'data' && <DataDemos key={demo} demo={demo} />}
      {collection === 'media' && <MediaDemos />}
      {collection === 'states' && <FeedbackDemos key={demo} demo={demo} />}
    </>
  );
}
