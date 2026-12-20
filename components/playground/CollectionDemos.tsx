'use client';

import { useState, type ReactNode } from 'react';
import {
  Archive,
  ArrowUpRight,
  Columns3,
  Copy,
  FileText,
  FolderTree,
  Info,
  KeyRound,
  List,
  MapPinned,
  MousePointerClick,
  Palette,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  Tags,
  Trash2,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import {
  AreaInput,
  BulkActionBar,
  Button,
  Card,
  Checkbox,
  ColorPicker,
  ColumnVisibilityMenu,
  ConfirmDialog,
  ContextMenu,
  CopyButton,
  CurrencyInput,
  EditableCell,
  ErrorState,
  ImageGallery,
  ImageUploader,
  KanbanBoard,
  LocationPicker,
  NumberInput,
  OTPInput,
  PageLoader,
  PasswordInput,
  PercentageInput,
  PhoneInput,
  Popover,
  PrintPreview,
  RangeSlider,
  SavedFilters,
  TagInput,
  TimePicker,
  TreeView,
  UnsavedChangesDialog,
  ViewToggle,
  useToast,
  type SavedFilter,
  type UploadedFileItem,
} from '@repo/ui';

function Panel({
  title,
  demos,
  icon: Icon,
  children,
  action,
  className = '',
}: {
  title: string;
  demos: string;
  icon: LucideIcon;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Card data-demo={demos} className={'p-5 sm:p-6 ' + className}>
      <div className="mb-5 flex items-center gap-2.5">
        <Icon size={18} strokeWidth={1.8} className="text-ui-secondary" />
        <h2 className="mr-auto text-[16px] font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

function Reset({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ui-muted hover:text-ui-secondary"
    >
      <RotateCcw size={13} />
      Reset
    </button>
  );
}

function price(n: number) {
  return n ? 'PKR ' + n / 1000000 + 'M' : 'PKR 0';
}

export function InputDemos() {
  const [pricing, setPricing] = useState(0);
  const [contact, setContact] = useState(0);
  const toast = useToast();
  return (
    <div className="demo-grid">
      <Panel
        title="Pricing & measurements"
        demos="CurrencyInput AreaInput NumberInput PercentageInput RangeSlider"
        icon={Wallet}
        action={<Reset onClick={() => setPricing((k) => k + 1)} />}
      >
        <div key={pricing} className="grid min-w-0 gap-x-5 gap-y-5 sm:grid-cols-2">
          <CurrencyInput label="Property price" defaultValue={18500000} />
          <AreaInput label="Area" defaultValue={10} />
          <NumberInput label="Units" min={0} step={1} defaultValue={3} />
          <PercentageInput label="Commission" defaultValue={2.5} />
          <RangeSlider
            label="Price range"
            min={0}
            max={50000000}
            step={500000}
            defaultValue={[8000000, 35000000]}
            formatValue={price}
            className="sm:col-span-2"
          />
        </div>
      </Panel>
      <Panel
        title="Contact & access"
        demos="PhoneInput PasswordInput OTPInput"
        icon={KeyRound}
        action={<Reset onClick={() => setContact((k) => k + 1)} />}
      >
        <div key={contact} className="grid min-w-0 gap-5">
          <PhoneInput label="Phone number" placeholder="300 1234567" />
          <PasswordInput placeholder="Enter password" />
          <OTPInput onComplete={() => toast.info('All six digits entered')} />
        </div>
      </Panel>
      <Panel title="Tags & colors" demos="TagInput ColorPicker" icon={Tags}>
        <div className="grid min-w-0 gap-5">
          <TagInput label="Amenities" defaultValue={['Parking', 'Garden']} />
          <ColorPicker label="Label color" />
        </div>
      </Panel>
      <Panel title="Time & location" demos="TimePicker LocationPicker" icon={MapPinned}>
        <div className="grid gap-5">
          <TimePicker label="Visit time" defaultValue="14:30" />
          <LocationPicker />
        </div>
      </Panel>
    </div>
  );
}

export function ActionDemos({ openPalette }: { openPalette: () => void }) {
  const toast = useToast();
  return (
    <div className="demo-grid">
      <Panel title="Quick actions" demos="CommandPalette Popover ContextMenu" icon={MousePointerClick}>
        <div className="flex flex-wrap gap-4">
          <Button onClick={openPalette} size="sm">
            Command palette <kbd>Ctrl K</kbd>
          </Button>
          <Popover
            trigger={
              <>
                <Info size={15} />
                Popover
              </>
            }
            label="Popover"
          >
            <b>Unit availability</b>
            <p className="mt-2 text-xs leading-relaxed text-ui-muted">
              Reserved units stay on hold until the reservation expires.
            </p>
          </Popover>
        </div>
        <ContextMenu
          className="ui-well mt-6 rounded-xl p-6 text-center text-sm text-ui-muted"
          items={[
            {
              label: 'Open details',
              icon: <ArrowUpRight size={14} />,
              onSelect: () => toast.info('Unit A-102', '2 bedrooms · 1,200 sq ft'),
            },
            {
              label: 'Archive',
              icon: <Archive size={14} />,
              onSelect: () => toast.info('Archive selected'),
            },
          ]}
        >
          Right-click here or focus and press Enter
        </ContextMenu>
      </Panel>
      <Panel title="Copy to clipboard" demos="CopyButton" icon={Copy}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <code className="text-sm">UNIT-A-102</code>
          <CopyButton text="UNIT-A-102" />
        </div>
      </Panel>
    </div>
  );
}

const stages = [
  { id: 'new', label: 'New' },
  { id: 'review', label: 'In review' },
  { id: 'done', label: 'Complete' },
];
const records = [
  { id: '1', title: 'Garden residence', column: 'new' },
  { id: '2', title: 'Marina loft', column: 'review' },
  { id: '3', title: 'Hilltop villa', column: 'new' },
  { id: '4', title: 'Park view suite', column: 'done' },
];
const columns = [
  { id: 'name', label: 'Name', locked: true },
  { id: 'status', label: 'Status' },
  { id: 'id', label: 'Reference' },
];

export function DataDemos({ demo }: { demo?: string }) {
  const [items, setItems] = useState(records);
  const [visible, setVisible] = useState(['id', 'name', 'status']);
  const [selected, setSelected] = useState<string[]>(demo === 'BulkActionBar' ? ['1'] : []);
  const [view, setView] = useState<'table' | 'board'>(demo === 'KanbanBoard' ? 'board' : 'table');
  const [filter, setFilter] = useState('');
  const [filters, setFilters] = useState<SavedFilter<string>[]>([{ name: 'New entries', value: 'new' }]);
  const shown = items.filter((row) => !filter || row.column === filter);
  function apply(next: string) {
    setFilter(next);
    setSelected([]);
  }

  return (
    <div className="grid min-w-0 gap-6">
      <Panel
        title="Table & board"
        demos="ViewToggle SavedFilters ColumnVisibilityMenu BulkActionBar EditableCell KanbanBoard"
        icon={Columns3}
      >
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <ViewToggle
            value={view}
            onChange={setView}
            options={[
              { id: 'table', label: 'Table', icon: <List size={15} /> },
              { id: 'board', label: 'Board', icon: <Columns3 size={15} /> },
            ]}
          />
          {view === 'table' && (
            <>
              <select
                value={filter}
                aria-label="Status filter"
                onChange={(e) => apply(e.target.value)}
                className="ui-well rounded-xl p-2 text-sm sm:ml-auto"
              >
                <option value="">All statuses</option>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.label}
                  </option>
                ))}
              </select>
              <SavedFilters filters={filters} onChange={setFilters} current={filter} onApply={apply} />
              <ColumnVisibilityMenu columns={columns} visible={visible} onChange={setVisible} />
            </>
          )}
          <Reset
            onClick={() => {
              setItems(records);
              setVisible(columns.map((c) => c.id));
              apply('');
            }}
          />
        </div>
        {view === 'table' ? (
          <>
            <BulkActionBar count={selected.length} onClear={() => setSelected([])}>
              <Button
                size="sm"
                onClick={() => {
                  setItems(items.map((i) => (selected.includes(i.id) ? { ...i, column: 'done' } : i)));
                  setSelected([]);
                }}
              >
                Mark complete
              </Button>
            </BulkActionBar>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="text-xs text-ui-muted">
                  <tr>
                    <th className="w-10 py-3">
                      <Checkbox
                        aria-label="Select all"
                        disabled={!shown.length}
                        checked={!!shown.length && selected.length === shown.length}
                        indeterminate={selected.length > 0 && selected.length < shown.length}
                        onChange={(e) => setSelected(e.target.checked ? shown.map((i) => i.id) : [])}
                      />
                    </th>
                    {columns
                      .filter((c) => visible.includes(c.id))
                      .map((c) => (
                        <th className="px-2" key={c.id}>
                          {c.label}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((row) => (
                    <tr key={row.id} className="border-t border-ui-line">
                      <td className="py-4">
                        <Checkbox
                          aria-label={'Select ' + row.title}
                          checked={selected.includes(row.id)}
                          onChange={(e) =>
                            setSelected(
                              e.target.checked
                                ? [...selected, row.id]
                                : selected.filter((id) => id !== row.id),
                            )
                          }
                        />
                      </td>
                      <td className="px-2">
                        <EditableCell
                          required
                          label="name"
                          value={row.title}
                          onSave={(title) =>
                            setItems(items.map((i) => (i.id === row.id ? { ...i, title } : i)))
                          }
                        />
                      </td>
                      {visible.includes('status') && (
                        <td className="px-2">{stages.find((c) => c.id === row.column)?.label}</td>
                      )}
                      {visible.includes('id') && <td className="px-2 text-ui-muted">#10{row.id}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
              {!shown.length && (
                <p className="py-5 text-center text-sm text-ui-muted">No matching records</p>
              )}
            </div>
          </>
        ) : (
          <KanbanBoard
            columns={stages}
            items={items}
            onMove={(item, column) => {
              setItems(items.map((i) => (i.id === item.id ? { ...i, column } : i)));
              setSelected([]);
            }}
          />
        )}
      </Panel>
      <Panel title="Tree view" demos="TreeView" icon={FolderTree}>
        <TreeView
          defaultExpanded={['a']}
          nodes={[
            {
              id: 'a',
              label: 'Marina Heights',
              children: [
                {
                  id: 'tower',
                  label: 'Tower A',
                  children: [
                    { id: '101', label: 'Unit 101' },
                    { id: '102', label: 'Unit 102' },
                  ],
                },
                { id: 'annex', label: 'Annex', children: [{ id: '103', label: 'Unit 103' }] },
              ],
            },
            { id: 'b', label: 'Garden Villas', children: [{ id: 'villa', label: 'Villa 3' }] },
          ]}
        />
      </Panel>
    </div>
  );
}

export function MediaDemos() {
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [print, setPrint] = useState(false);
  return (
    <div className="demo-grid">
      <Panel title="Image uploader" demos="ImageUploader" icon={FileText}>
        <ImageUploader
          files={files}
          maxFiles={8}
          onFilesChange={setFiles}
          helperText="Up to 8 images, 10 MB each"
        />
      </Panel>
      <Panel title="Image gallery" demos="ImageGallery" icon={Palette}>
        <ImageGallery images={files.flatMap((f) => (f.file ? [{ src: f.file, alt: f.name }] : []))} />
      </Panel>
      <Panel title="Print preview" demos="PrintPreview" icon={Printer}>
        <Button size="sm" variant="outline" onClick={() => setPrint(true)}>
          Preview sample receipt
        </Button>
        <PrintPreview open={print} onClose={() => setPrint(false)}>
          <h2 className="mb-6 text-2xl font-semibold">Sample receipt</h2>
          <p>Reference #104</p>
          <p className="my-4 border-y py-4">Park view suite · Reservation</p>
          <p className="font-bold">Total paid &nbsp; PKR 50,000</p>
        </PrintPreview>
      </Panel>
    </div>
  );
}

export function FeedbackDemos({ demo }: { demo?: string }) {
  const [dialog, setDialog] = useState<'confirm' | 'unsaved' | null>(null);
  const [retry, setRetry] = useState(demo === 'PageLoader');
  const toast = useToast();
  return (
    <div className="demo-grid">
      <Panel
        title="Confirmation dialogs"
        demos="ConfirmDialog UnsavedChangesDialog"
        icon={SlidersHorizontal}
      >
        <div className="flex flex-wrap gap-4">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Trash2 size={15} />}
            onClick={() => setDialog('confirm')}
          >
            Confirm deletion
          </Button>
          <Button size="sm" onClick={() => setDialog('unsaved')}>
            Unsaved changes
          </Button>
        </div>
        <ConfirmDialog
          open={dialog === 'confirm'}
          onClose={() => setDialog(null)}
          title="Delete sample entry?"
          destructive
          confirmLabel="Delete"
          onConfirm={() => {
            setDialog(null);
            toast.success('Deletion confirmed');
          }}
        >
          This action cannot be undone.
        </ConfirmDialog>
        <UnsavedChangesDialog
          open={dialog === 'unsaved'}
          onCancel={() => setDialog(null)}
          onDiscard={() => {
            setDialog(null);
            toast.info('Changes discarded');
          }}
        />
      </Panel>
      <Panel title="Loading & errors" demos="PageLoader ErrorState" icon={RotateCcw}>
        {retry ? (
          <div className="text-center">
            <PageLoader fullscreen={false} label="Loading preview…" />
            <Button size="sm" variant="outline" onClick={() => setRetry(false)}>
              Show error
            </Button>
          </div>
        ) : (
          <ErrorState
            title="Sample error"
            message="Try again to preview the loading state."
            onRetry={() => setRetry(true)}
          />
        )}
      </Panel>
    </div>
  );
}
