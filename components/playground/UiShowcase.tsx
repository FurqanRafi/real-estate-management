'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Ban,
  Bell,
  Building2,
  CalendarDays,
  ChevronDown, Layers3, LayoutGrid, Menu, PanelLeft, Search,
  Compass,
  Copy,
  Download,
  Eye,
  FileText,
  Mail,
  MessageSquare,
  Palette,
  Plus,
  Settings,
  Star,
  Table2,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CommandPalette,
  ColorPicker,
  DEFAULT_THEME,
  CardHeader,
  CardTitle,
  Checkbox,
  DataTable,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyState,
  FileList,
  FileUpload,
  Form,
  IconButton,
  Input,
  Modal,
  MultiSelect,
  NotificationCenter,
  Pagination,
  RadioGroup,
  RHFCheckbox,
  RHFDatePicker,
  RHFDateTimePicker,
  RHFFileUpload,
  RHFInput,
  RHFMultiSelect,
  RHFRadioGroup,
  RHFSelect,
  RHFSwitch,
  RHFTextarea,
  Select,
  SidebarItem,
  Skeleton,
  Spinner,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  Typography,
  useDisclosure,
  useForm,
  useTheme,
  useToast,
  type DataTableColumn,
  type DateRange,
  type ModalSize,
  type NotificationItem,
  type PartialUiTheme,
  type SelectOption,
  type SortDescriptor,
  type UploadedFileItem,
} from '@repo/ui';
import { collections, Library, type Collection } from './Library';
import { apiGet } from '@/lib/api';
import {
  AnalyticsSection,
  CalendarMediaSection,
  CommsWorkflowSection,
  RealEstateSuiteSection,
} from '@/components/playground/RealEstateExtrasShowcase';

interface Health {
  status: string;
}

interface ListingInquiryFormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  assetClass: string | null;
  roles: string[];
  listingDate: Date | null;
  showingAt: Date | null;
  contractType: string;
  remarks: string;
  instantAlerts: boolean;
  documents: UploadedFileItem[];
  acceptPolicy: boolean;
}

interface ModalListingValues {
  propertyTitle: string;
  contactEmail: string;
  assetClass: string | null;
  openHouseAt: Date | null;
  supportingDocs: UploadedFileItem[];
}

interface PropertyRow {
  id: string;
  title: string;
  market: string;
  assetClass: string;
  areaSqft: number;
  price: number;
  status: 'listed' | 'under-offer' | 'suspended';
}

const SAMPLE_PROPERTIES: PropertyRow[] = [
  { id: 'PROP-101', title: 'Skyline Glass Penthouse 42A', market: 'Midtown, New York', assetClass: 'Luxury Penthouse', areaSqft: 3420, price: 2450000, status: 'listed' },
  { id: 'PROP-102', title: 'Harborview Class-A Suite 800', market: 'Financial Dist, SF', assetClass: 'Commercial Office', areaSqft: 5180, price: 3400000, status: 'listed' },
  { id: 'PROP-103', title: 'The Courtyard Modern Villa #14', market: 'Westlake, Austin', assetClass: 'Single-Family Villa', areaSqft: 4100, price: 1190000, status: 'under-offer' },
  { id: 'PROP-104', title: 'Marina Crest Sky Villa #1201', market: 'Brickell, Miami', assetClass: 'Waterfront Condo', areaSqft: 3250, price: 1890000, status: 'listed' },
  { id: 'PROP-105', title: 'Old Mill Warehouse Loft', market: 'Fulton Market, Chicago', assetClass: 'Industrial / Loft', areaSqft: 6400, price: 1620000, status: 'suspended' },
  { id: 'PROP-106', title: 'SoHo Flagship Retail Corner', market: 'SoHo, New York', assetClass: 'Retail & Mixed-Use', areaSqft: 2950, price: 4850000, status: 'under-offer' },
  { id: 'PROP-107', title: 'Pacific Palisades Cliff Home', market: 'Santa Monica, LA', assetClass: 'Single-Family Villa', areaSqft: 5620, price: 5290000, status: 'listed' },
  { id: 'PROP-108', title: 'Beacon Hill Brownstone #9', market: 'Back Bay, Boston', assetClass: 'Townhouse', areaSqft: 2840, price: 2180000, status: 'listed' },
  { id: 'PROP-109', title: 'Bayside Tech Campus Pavilion', market: 'Bellevue, Seattle', assetClass: 'Commercial Office', areaSqft: 8900, price: 6150000, status: 'listed' },
  { id: 'PROP-110', title: 'Emerald Ridge Townhome #4B', market: 'Cherry Creek, Denver', assetClass: 'Townhouse', areaSqft: 2310, price: 945000, status: 'under-offer' },
  { id: 'PROP-111', title: 'Monarch Tower Duplex #31C', market: 'Uptown, Dallas', assetClass: 'Luxury Penthouse', areaSqft: 3080, price: 1740000, status: 'listed' },
  { id: 'PROP-112', title: 'Sunbelt Logistics Hub #3', market: 'Mesa, Phoenix', assetClass: 'Industrial / Loft', areaSqft: 14200, price: 3890000, status: 'suspended' },
];

const ASSET_CLASS_OPTIONS: SelectOption[] = [
  { value: 'penthouse', label: 'Luxury Penthouse', description: 'High-rise full & half-floor residences' },
  { value: 'villa', label: 'Single-Family Villa', description: 'Gated & private residential estates' },
  { value: 'commercial', label: 'Commercial Class-A Office', description: 'Corporate & multi-tenant floors' },
  { value: 'retail', label: 'Retail & Mixed-Use', description: 'High-street & corner storefronts' },
  { value: 'waterfront', label: 'Waterfront Condominium', description: 'Marina & coastal developments' },
  { value: 'land', label: 'Development Land Parcel', description: 'Requires zoning clearance', disabled: true },
];

const BROKERAGE_ROLE_OPTIONS: SelectOption[] = [
  { value: 'managing_broker', label: 'Managing Broker', description: 'Portfolio & escrow sign-off' },
  { value: 'listing_partner', label: 'Senior Listing Partner', description: 'Exclusive seller mandates' },
  { value: 'buyer_advisor', label: 'Buyer Acquisition Advisor', description: 'Client tours & offers' },
  { value: 'leasing_director', label: 'Commercial Leasing Director', description: 'Corporate tenant roll' },
  { value: 'escrow_officer', label: 'Escrow & Compliance', description: 'Title, KYC & closing wires' },
  { value: 'property_manager', label: 'Asset / Property Manager', description: 'Maintenance & occupancy' },
];

const THEME_PRESETS: { name: string; swatch: string; accent: string; tokens: PartialUiTheme }[] = [
  {
    name: 'Soft blue', swatch: DEFAULT_THEME.navy, accent: DEFAULT_THEME.gold, tokens: DEFAULT_THEME,
  },
  {
    name: 'Slate & Cobalt',
    swatch: '#0f172a',
    accent: '#2563eb',
    tokens: {
      navy: '#0f172a',
      navy2: '#1e293b',
      gold: '#2563eb',
      gold2: '#1d4ed8',
      bg: '#dce5f1',
      card: '#e4edf8',
      surfaceSubtle: '#cfdced',
      line: '#bacbde',
      muted: '#475e79',
      text: '#0f172a',
      ring: '#2563eb',
    },
  },
  {
    name: 'Zinc & Emerald',
    swatch: '#18181b',
    accent: '#047857',
    tokens: {
      navy: '#18181b',
      navy2: '#27272a',
      gold: '#047857',
      gold2: '#065f46',
      bg: '#dcefe7',
      card: '#e5f6ef',
      surfaceSubtle: '#cfe6dd',
      line: '#b4d5c7',
      muted: '#405f56',
      text: '#18181b',
      ring: '#047857',
    },
  },
  {
    name: 'Plum & Rose',
    swatch: '#422337',
    accent: '#a34263',
    tokens: {
      navy: '#422337',
      navy2: '#60344d',
      gold: '#a34263',
      gold2: '#81304f',
      bg: '#f1e4e8',
      card: '#fbf0f2',
      surfaceSubtle: '#ecdae1',
      line: '#dac1cb',
      muted: '#715461',
      text: '#351e2c',
      ring: '#a34263',
    },
  },
  {
    name: 'Indigo Studio',
    swatch: '#1e1b4b',
    accent: '#5751ce',
    tokens: {
      navy: '#1e1b4b',
      navy2: '#312e81',
      gold: '#5751ce',
      gold2: '#4434ae',
      bg: '#e6e2f8',
      card: '#efebff',
      surfaceSubtle: '#dad5f4',
      line: '#cbc4e8',
      muted: '#57517c',
      text: '#1e1b4b',
      ring: '#5751ce',
    },
  },
];

function ThemePresets() {
  const { theme, setTheme } = useTheme();
  return THEME_PRESETS.map(({ name, swatch, accent, tokens }) => {
    const active = Object.entries(tokens).every(([key, color]) => theme[key as keyof typeof theme] === color);
    return (
      <button
        type="button"
        key={name}
        aria-pressed={active}
        onClick={() => setTheme(tokens)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-ui-line bg-ui-surface-subtle/70 px-2.5 py-2 text-xs font-medium text-ui-text hover:border-ui-primary/50 aria-pressed:border-ui-secondary aria-pressed:bg-ui-secondary/10 aria-pressed:text-ui-secondary-hover"
      >
        <span className="size-3 rounded-full" style={{ background: swatch }} />
        <span className="size-3 rounded-full" style={{ background: accent }} />
        {name}
      </button>
    );
  });
}

type SectionId =
  | 'library'
  | 'real-estate'
  | 'overview'
  | 'forms'
  | 'data-display'
  | 'analytics'
  | 'calendar-media'
  | 'comms-workflow'
  | 'navigation'
  | 'feedback';

export function UiShowcase() {
  const { theme, updateTheme, resetTheme } = useTheme();
  const toast = useToast();

  const [health, setHealth] = useState<'idle' | 'loading' | 'up' | 'down'>('idle');
  function checkHealth() {
    setHealth('loading');
    apiGet<Health>('/api/health')
      .then((h) => setHealth(h.status === 'ok' ? 'up' : 'down'))
      .catch(() => setHealth('down'));
  }

  // Navigation & layout state
  const [activeSection, setActiveSection] = useState<SectionId>('library');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const mainScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = 0;
    }
  }, [activeSection]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      title: 'Formal Purchase Offer Received',
      description: 'Liam Henderson submitted $1,165,000 cash offer on Courtyard Villa #14.',
      timestamp: '5m ago',
      read: false,
      tone: 'info',
      category: 'Offers',
    },
    {
      id: 'n2',
      title: 'Earnest Wire Verified in Escrow',
      description: '10% deposit ($245,000) cleared for Skyline Penthouse 42A.',
      timestamp: '32m ago',
      read: false,
      tone: 'success',
      category: 'Escrow',
    },
    {
      id: 'n3',
      title: 'Private Tour Scheduled',
      description: 'Harborview Suite 800 walkthrough tomorrow at 10:30 AM.',
      timestamp: '2h ago',
      read: true,
      tone: 'warning',
      category: 'Tours',
    },
  ]);

  // Primitives & Floating Label quick preview state
  const [buttonLoading, setButtonLoading] = useState(false);
  const [quickFirstName, setQuickFirstName] = useState('');
  const [quickLastName, setQuickLastName] = useState('');
  const [quickWorkEmail, setQuickWorkEmail] = useState('');
  const [quickAssetClass, setQuickAssetClass] = useState<string | null>(null);

  // React Hook Form validated demos
  const inquiryForm = useForm<ListingInquiryFormValues>({
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      assetClass: null,
      roles: [],
      listingDate: null,
      showingAt: null,
      contractType: 'exclusive',
      remarks: '',
      instantAlerts: true,
      documents: [],
      acceptPolicy: false,
    },
  });
  const [submittedPayload, setSubmittedPayload] = useState<string | null>(null);

  const modalListingForm = useForm<ModalListingValues>({
    mode: 'onTouched',
    defaultValues: {
      propertyTitle: '',
      contactEmail: '',
      assetClass: 'penthouse',
      openHouseAt: null,
      supportingDocs: [],
    },
  });

  // Forms state
  const [demoFirstName, setDemoFirstName] = useState('');
  const [demoLastName, setDemoLastName] = useState('');
  const [email, setEmail] = useState('broker@real-estate.io');
  const [password, setPassword] = useState('demo1234');
  const [remarks, setRemarks] = useState('Corner penthouse with private elevator landing and panoramic skyline terrace.');
  const [assetClass, setAssetClass] = useState<string | null>('penthouse');
  const [roles, setRoles] = useState<string[]>(['managing_broker', 'listing_partner']);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [indeterminateCheck, setIndeterminateCheck] = useState(true);
  const [contractType, setContractType] = useState('exclusive');
  const [autoSyndicate, setAutoSyndicate] = useState(true);
  const [singleDate, setSingleDate] = useState<Date | null>(() => new Date(2026, 11, 5));
  const [dateRange, setDateRange] = useState<DateRange>(() => ({
    start: new Date(2026, 11, 5),
    end: new Date(2026, 11, 12),
  }));
  const [showingDateTime, setShowingDateTime] = useState<Date | null>(() => new Date(2026, 11, 5, 10, 30));
  const [cutoffDateTime24, setCutoffDateTime24] = useState<Date | null>(() => new Date(2026, 11, 5, 17, 0));
  const [uploadedDocs, setUploadedDocs] = useState<UploadedFileItem[]>([
    {
      id: 'demo-deed',
      name: 'Preliminary-Title-Report-42A.pdf',
      size: 1_840_200,
      type: 'application/pdf',
      status: 'uploaded',
      progress: 100,
      url: '#title-report',
    },
    {
      id: 'demo-floorplan',
      name: 'Architectural-Floorplan-HD.png',
      size: 425_000,
      type: 'image/png',
      status: 'error',
      errorMessage: 'Upload interrupted — click retry',
    },
  ]);
  const [logoFiles, setLogoFiles] = useState<UploadedFileItem[]>([]);

  const simulateUpload = (accepted: UploadedFileItem[]) => {
    for (const item of accepted) {
      let progress = 15;
      const interval = window.setInterval(() => {
        progress = Math.min(100, progress + 25);
        setUploadedDocs((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  progress,
                  status: progress >= 100 ? 'uploaded' : 'uploading',
                }
              : f,
          ),
        );
        if (progress >= 100) {
          window.clearInterval(interval);
          toast.success('Document uploaded', `${item.name} is verified.`);
        }
      }, 280);
    }
  };

  // DataTable state
  const [tableLoading, setTableLoading] = useState(false);
  const [tableEmpty, setTableEmpty] = useState(false);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>(['PROP-101', 'PROP-103']);
  const [sorting, setSorting] = useState<SortDescriptor[]>([{ columnId: 'price', direction: 'desc' }]);
  const [removableTags, setRemovableTags] = useState(['Verified Title', 'Waterfront', 'Exclusive Mandate']);

  // Navigation demos state
  const [underlineTab, setUnderlineTab] = useState('for-sale');
  const [pillTab, setPillTab] = useState('all');
  const [standalonePage, setStandalonePage] = useState(2);
  const [standalonePageSize, setStandalonePageSize] = useState(10);

  // Feedback & Overlays state
  const modal = useDisclosure();
  const uploadModal = useDisclosure();
  const [modalSize, setModalSize] = useState<ModalSize>('md');
  const [modalFiles, setModalFiles] = useState<UploadedFileItem[]>([
    {
      id: 'modal-brochure',
      name: 'Skyline-Penthouse-Brochure-2026.pdf',
      size: 1_240_500,
      type: 'application/pdf',
      status: 'uploaded',
      progress: 100,
      url: '#brochure',
    },
  ]);
  const rightDrawer = useDisclosure();
  const leftDrawer = useDisclosure();
  const [showDismissibleAlert, setShowDismissibleAlert] = useState(true);

  const simulateModalUpload = (accepted: UploadedFileItem[]) => {
    for (const item of accepted) {
      let progress = 20;
      const interval = window.setInterval(() => {
        progress = Math.min(100, progress + 25);
        setModalFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? { ...f, progress, status: progress >= 100 ? 'uploaded' : 'uploading' }
              : f,
          ),
        );
        if (progress >= 100) {
          window.clearInterval(interval);
        }
      }, 240);
    }
  };

  const columns: DataTableColumn<PropertyRow>[] = [
    {
      id: 'title',
      header: 'Property',
      accessorKey: 'title',
      sortable: true,
      filterable: true,
      filterPlaceholder: 'Filter property…',
      cell: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar
            name={row.title}
            size="sm"
            status={row.status === 'listed' ? 'online' : row.status === 'under-offer' ? 'away' : 'offline'}
          />
          <div className="min-w-0">
            <div className="truncate font-medium text-ui-text">{row.title}</div>
            <div className="truncate text-xs text-ui-muted">
              {row.id} • {row.market}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'assetClass',
      header: 'Asset Class',
      accessorKey: 'assetClass',
      sortable: true,
      filterable: true,
      filterPlaceholder: 'Filter type…',
    },
    {
      id: 'areaSqft',
      header: 'Area',
      accessorKey: 'areaSqft',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="font-mono text-xs tabular-nums text-ui-muted">
          {row.areaSqft.toLocaleString()} sqft
        </span>
      ),
    },
    {
      id: 'price',
      header: 'Asking Price',
      accessorKey: 'price',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="font-semibold tabular-nums">
          ${row.price.toLocaleString()}
        </span>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => (
        <Badge
          dot
          variant={
            row.status === 'listed'
              ? 'success'
              : row.status === 'under-offer'
                ? 'warning'
                : 'danger'
          }
        >
          {row.status === 'listed'
            ? 'Listed'
            : row.status === 'under-offer'
              ? 'Under Offer'
              : 'Off Market'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: '',
      align: 'right',
      cell: (row) => (
        <DropdownMenu
          trigger={
            <Button variant="ghost" size="sm">
              Actions ▾
            </Button>
          }
          items={[
            {
              id: 'view',
              label: 'Inspect Listing',
              icon: <Eye className="h-3.5 w-3.5" />,
              onSelect: () => {
                toast.info(`Inspecting ${row.id}`, `${row.title} • $${row.price.toLocaleString()}`);
              },
            },
            {
              id: 'brochure',
              label: 'Send Brochure',
              icon: <Mail className="h-3.5 w-3.5" />,
              shortcut: '⌘M',
              onSelect: () => {
                toast.success('Brochure Sent', `Dispatched digital deck for ${row.title}`);
              },
            },
            { type: 'divider' },
            {
              id: 'archive',
              label: 'Take Off Market',
              icon: <Ban className="h-3.5 w-3.5" />,
              destructive: true,
              onSelect: () => {
                toast.warning('Listing Paused', `${row.title} marked off-market`);
              },
            },
          ]}
        />
      ),
    },
  ];

  const [collection, setCollection] = useState<Collection>('inputs');
  const [demo, setDemo] = useState<string>();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems: { id: SectionId; label: string; icon: ReactNode }[] = [
    { id: 'library', label: 'Component library', icon: <LayoutGrid /> },
    { id: 'overview', label: 'Foundations', icon: <Palette /> },
    { id: 'forms', label: 'Forms', icon: <FileText /> },
    { id: 'data-display', label: 'Tables & lists', icon: <Table2 /> },
    { id: 'navigation', label: 'Navigation', icon: <Compass /> },
    { id: 'feedback', label: 'Overlays & alerts', icon: <Bell /> },
    { id: 'real-estate', label: 'Properties & CRM', icon: <Building2 /> },
    { id: 'analytics', label: 'Analytics', icon: <TrendingUp /> },
    { id: 'calendar-media', label: 'Calendar & media', icon: <CalendarDays /> },
    { id: 'comms-workflow', label: 'Communication', icon: <MessageSquare /> },
  ];

  function navigate(id: SectionId) {
    setActiveSection(id);
    setMobileOpen(false);
  }
  const searchItems = [
    ...navItems.map(item => ({
      id: item.id, label: item.label, group: 'Section', icon: item.icon, onSelect: () => navigate(item.id),
    })),
    ...collections.flatMap(group => group.names.map(name => ({
      id: name, label: name.replace(/([a-z])([A-Z])/g, '$1 $2').replace('OTPInput','OTP Input'),
      keywords: name, group: group.label, icon: <group.icon size={16} />,
      onSelect: () => {
        navigate('library');
        setCollection(group.id);
        setDemo(name);
        requestAnimationFrame(() => {
          const target = document.querySelector<HTMLElement>('[data-demo~="' + name + '"]');
          target?.scrollIntoView({block:'nearest'});
          target?.animate([{outline:'2px solid var(--ui-ring)'},{outline:'2px solid transparent'}], 1500);
        });
      },
    }))),
  ];
  const sections = (collapsed: boolean) => (
    <nav aria-label="Component sections" className="showcase-nav">
      {navItems.map((item, index) => (
        <div key={item.id}>
          {index === 6 && (collapsed ? <hr className="my-3 border-ui-line" /> :
            <div className="mt-6 mb-2 px-3 text-[11px] font-medium tracking-wider text-ui-muted uppercase">Examples</div>)}
          <SidebarItem label={item.label} icon={item.icon} tone="light"
            active={activeSection === item.id} collapsed={collapsed}
            onClick={() => navigate(item.id)} />
        </div>
      ))}
    </nav>
  );

  return (
    <div className="showcase fixed inset-0 flex overflow-hidden bg-ui-bg text-ui-text">
      <aside className={'ui-raised hidden shrink-0 flex-col rounded-[22px] p-3 md:flex ' + (sidebarCollapsed ? 'w-[74px]' : 'w-[224px]')}>
        <div className="flex h-14 shrink-0 items-center justify-between gap-1 px-2">
          {!sidebarCollapsed && <div className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.045em]">
            <span className="brand-mark"><Layers3 size={19} strokeWidth={2.1}/></span>Estate UI
          </div>}
          <IconButton size="sm" variant="ghost" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            icon={<PanelLeft size={16}/>} onClick={() => setSidebarCollapsed(c => !c)} className="text-ui-muted" />
        </div>
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
          {sections(sidebarCollapsed)}
        </div>
        <div className="shrink-0 border-t border-ui-line px-1 pt-3 pb-1">
          <SidebarItem label="Theme settings" tone="light" icon={<Settings size={17}/>}
            collapsed={sidebarCollapsed} onClick={rightDrawer.open} />
        </div>
      </aside>
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} side="left" size="sm" title="Estate UI">
        {sections(false)}
      </Drawer>
      <CommandPalette title="Find a component" items={searchItems} open={searchOpen}
        onOpenChange={setSearchOpen} placeholder="Search components…" />
      <div className="flex h-full min-w-0 flex-1 flex-col">
        <header className="showcase-header relative z-30 flex shrink-0 items-center gap-3">
          <button className="ui-trigger md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={18}/></button>
          <button type="button" className="ui-raised flex h-11 min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 text-left text-sm text-ui-muted sm:max-w-[390px]"
            onClick={() => setSearchOpen(true)} aria-label="Search components" aria-keyshortcuts="Control+k Meta+k">
            <Search className="shrink-0" size={17} /><span className="truncate">Search components…</span>
            <kbd className="ui-well ml-auto hidden shrink-0 rounded-md px-2 py-1 font-sans text-[11px] font-medium sm:block">Ctrl K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-3 sm:gap-5">
            {activeSection === 'real-estate' && <Button size="sm" className="hidden lg:inline-flex"
              leftIcon={<Plus size={14} />} onClick={modal.open}>New listing</Button>}
            <NotificationCenter
              notifications={notifications}
              onMarkAsRead={(id) =>
                setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
              }
              onMarkAllAsRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
              onDismiss={(id) => setNotifications((prev) => prev.filter((n) => n.id !== id))}
              onItemClick={(item) => toast.info(item.title, item.description)}
            />
            <button type="button" className="ui-raised flex h-11 items-center gap-2.5 rounded-2xl px-3.5 text-sm font-medium"
              aria-label="Open theme studio" onClick={rightDrawer.open}>
              <Palette size={17} className="text-ui-secondary"/>
              <span className="hidden sm:inline">Theme studio</span>
              <ChevronDown size={14} className="hidden text-ui-muted sm:block"/>
            </button>
          </div>
        </header>

        <div ref={mainScrollRef} className="showcase-content min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-4 lg:gap-6">
            {activeSection === 'library' ?
              <Library collection={collection} demo={demo} change={id => {setCollection(id); setDemo(undefined);}} openPalette={() => setSearchOpen(true)} /> :
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">{navItems.find(item => item.id === activeSection)?.label}</h1>
                {activeSection === 'overview' && <Button size="sm" variant="outline" onClick={checkHealth} isLoading={health === 'loading'}>
                  {health === 'idle' ? 'Check API' : health === 'up' ? 'API connected' : 'API offline'}
                </Button>}
              </div>}
            {activeSection === 'overview' && (
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <CardTitle className="text-sm">Color themes</CardTitle>
                  <CardDescription className="text-xs">
                    Choose a preset or adjust individual colors.
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ThemePresets />
                  <Button size="sm" variant="ghost" onClick={resetTheme}>
                    Reset
                  </Button>
                </div>
              </CardHeader>

                <CardContent className="border-t border-ui-line pt-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                    {(
                      [
                        ['navy', 'Primary'],
                        ['navy2', 'Primary Hover'],
                        ['gold', 'Accent'],
                        ['gold2', 'Accent Hover'],
                        ['bg', 'Canvas'],
                        ['card', 'Surface'],
                        ['line', 'Border'],
                        ['muted', 'Muted'],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 rounded-xl border border-ui-line bg-ui-card p-2 text-xs cursor-pointer hover:border-ui-primary/40"
                      >
                        <input
                          type="color"
                          value={theme[key]}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (key === 'navy') updateTheme({ navy: val, text: val });
                            else if (key === 'gold') updateTheme({ gold: val, ring: val });
                            else updateTheme({ [key]: val });
                          }}
                          className="h-6 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                        />
                        <span className="min-w-0 truncate">
                          <span className="block truncate font-medium text-ui-text">{label}</span>
                          <span className="block font-mono text-[10px] text-ui-muted">{theme[key]}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </CardContent>
            </Card>
            )}

            {/* SECTION 0: REAL-ESTATE SAAS SUITE */}
            {activeSection === 'real-estate' && (
              <div className="space-y-6">
                {/* Floating-Label Quick Lead Capture Bar right at top */}
                <Card>
                  <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Quick buyer lead</CardTitle>
                      <CardDescription>
                        Click &ldquo;First Name&rdquo; or any field below — the label smoothly floats slightly above the top border.
                      </CardDescription>
                    </div>
                    <Badge dot variant="info">Live preview</Badge>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Input
                      label="First Name"
                      placeholder="e.g. Ali"
                      required
                      value={quickFirstName}
                      onChange={(e) => setQuickFirstName(e.target.value)}
                    />
                    <Input
                      label="Last Name"
                      placeholder="e.g. Raza"
                      required
                      value={quickLastName}
                      onChange={(e) => setQuickLastName(e.target.value)}
                    />
                    <Input
                      label="Buyer Email"
                      type="email"
                      placeholder="ali@investor.com"
                      leftIcon={<Mail className="h-4 w-4" />}
                      value={quickWorkEmail}
                      onChange={(e) => setQuickWorkEmail(e.target.value)}
                    />
                    <Select
                      label="Preferred Asset Class"
                      options={ASSET_CLASS_OPTIONS}
                      value={quickAssetClass}
                      onChange={setQuickAssetClass}
                    />
                  </CardContent>
                </Card>

                <RealEstateSuiteSection />
              </div>
            )}

            {/* SECTION 1: PRIMITIVES */}
            {activeSection === 'overview' && (
              <div className="grid gap-6 lg:grid-cols-2">
                <Card elevated className="lg:col-span-2">
                  <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Modern Floating-Label Inputs</CardTitle>
                      <CardDescription>
                        Click any field (e.g. &ldquo;First Name&rdquo;) — the label smoothly elevates onto the top border when focused or filled.
                      </CardDescription>
                    </div>
                    <Badge dot variant="info">Interactive Floating Labels</Badge>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Input
                      label="First Name"
                      placeholder="e.g. Ali"
                      required
                      value={quickFirstName}
                      onChange={(e) => setQuickFirstName(e.target.value)}
                    />
                    <Input
                      label="Last Name"
                      placeholder="e.g. Raza"
                      required
                      value={quickLastName}
                      onChange={(e) => setQuickLastName(e.target.value)}
                    />
                    <Input
                      label="Work Email"
                      type="email"
                      placeholder="ali@real-estate.io"
                      leftIcon={<Mail className="h-4 w-4" />}
                      value={quickWorkEmail}
                      onChange={(e) => setQuickWorkEmail(e.target.value)}
                    />
                    <Select
                      label="Asset Class"
                      options={ASSET_CLASS_OPTIONS}
                      value={quickAssetClass}
                      onChange={setQuickAssetClass}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Buttons &amp; IconButtons</CardTitle>
                    <CardDescription>Clean SaaS variants, sizes, Lucide icons, and loading states.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button variant="primary">Primary Action</Button>
                      <Button variant="secondary">Accent Action</Button>
                      <Button variant="outline">Outline</Button>
                      <Button variant="ghost">Ghost</Button>
                      <Button variant="danger">Destructive</Button>
                    </div>

                    <Divider label="Sizes & Loading" />

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button size="sm">Small</Button>
                      <Button size="md">Medium</Button>
                      <Button size="lg">Large</Button>
                      <Button
                        isLoading={buttonLoading}
                        loadingText="Publishing…"
                        onClick={() => {
                          setButtonLoading(true);
                          window.setTimeout(() => {
                            setButtonLoading(false);
                            toast.success('Listing Published', 'MLS syndication completed.');
                          }, 1200);
                        }}
                      >
                        Publish Listing
                      </Button>
                    </div>

                    <Divider label="IconButtons & Tooltips" />

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Tooltip content="Add Property (Top)" placement="top">
                        <IconButton aria-label="Add" variant="primary" icon={<Plus className="h-4 w-4" />} />
                      </Tooltip>
                      <Tooltip content="Featured Listing (Bottom)" placement="bottom">
                        <IconButton aria-label="Star" variant="secondary" icon={<Star className="h-4 w-4" />} />
                      </Tooltip>
                      <Tooltip content="Workspace Settings (Left)" placement="left">
                        <IconButton aria-label="Settings" variant="outline" icon={<Settings className="h-4 w-4" />} />
                      </Tooltip>
                      <Tooltip content="Remove Listing (Right)" placement="right">
                        <IconButton aria-label="Delete" variant="danger" rounded="full" icon={<Trash2 className="h-4 w-4" />} />
                      </Tooltip>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Typography &amp; Dividers</CardTitle>
                    <CardDescription>Executive SaaS type hierarchy and semantic status tones.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    <Typography variant="overline" tone="secondary">
                      Real-Estate SaaS Design System
                    </Typography>
                    <Typography variant="h1">Heading 1 — Portfolio Overview</Typography>
                    <Typography variant="h2">Heading 2 — Commercial &amp; Luxury Assets</Typography>
                    <Typography variant="h3">Heading 3 — Brokerage Operations</Typography>
                    <Typography variant="subtitle" tone="muted">
                      Clean typography scale adapts automatically to centralized CSS variables.
                    </Typography>
                    <Typography variant="body">
                      Body copy maintains optimal contrast across crisp white cards and slate workspace surfaces.
                    </Typography>
                    <div className="flex items-center gap-3 pt-1">
                      <Typography variant="caption" tone="success">Verified Title</Typography>
                      <Divider orientation="vertical" className="h-4" />
                      <Typography variant="caption" tone="secondary">Featured Mandate</Typography>
                      <Divider orientation="vertical" className="h-4" />
                      <Typography variant="caption" tone="danger">Escrow Hold</Typography>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button size="sm" variant="ghost" onClick={() => setActiveSection('real-estate')}>
                      Explore Real-Estate Suite →
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            )}

            {/* SECTION 2: FORM CONTROLS */}
            {activeSection === 'forms' && (
              <div className="grid gap-6 lg:grid-cols-2">
                <Card elevated className="lg:col-span-2">
                  <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>React Hook Form — Property Mandate &amp; Buyer Onboarding</CardTitle>
                      <CardDescription>
                        Click &ldquo;Validate &amp; Submit&rdquo; while empty to test `react-hook-form` rules across all floating-label `@repo/ui` fields.
                      </CardDescription>
                    </div>
                    <Badge
                      dot
                      variant={
                        Object.keys(inquiryForm.formState.errors).length > 0
                          ? 'danger'
                          : inquiryForm.formState.isDirty
                            ? 'info'
                            : 'default'
                      }
                    >
                      {Object.keys(inquiryForm.formState.errors).length > 0
                        ? `${Object.keys(inquiryForm.formState.errors).length} validation error(s)`
                        : 'react-hook-form'}
                    </Badge>
                  </CardHeader>
                  <Form
                    form={inquiryForm}
                    onSubmit={(values) => {
                      const summary = JSON.stringify(
                        {
                          ...values,
                          password: '••••••••',
                          listingDate: values.listingDate?.toISOString() ?? null,
                          showingAt: values.showingAt?.toISOString() ?? null,
                          documents: values.documents.map((d) => ({ name: d.name, size: d.size })),
                        },
                        null,
                        2,
                      );
                      setSubmittedPayload(summary);
                      toast.success(
                        'Mandate Validated',
                        `Registered ${values.firstName} ${values.lastName} cleanly.`,
                      );
                    }}
                    onInvalid={() => {
                      toast.error('Validation Failed', 'Please complete the highlighted fields.');
                    }}
                  >
                    <CardContent className="grid gap-4 md:grid-cols-2">
                      <RHFInput
                        name="firstName"
                        label="First Name"
                        placeholder="e.g. Ali"
                        required
                        rules={{
                          required: 'First name is required',
                          minLength: { value: 2, message: 'Must be at least 2 characters' },
                        }}
                      />

                      <RHFInput
                        name="lastName"
                        label="Last Name"
                        placeholder="e.g. Raza"
                        required
                        rules={{
                          required: 'Last name is required',
                          minLength: { value: 2, message: 'Must be at least 2 characters' },
                        }}
                      />

                      <RHFInput
                        name="email"
                        type="email"
                        label="Client or Broker Email"
                        placeholder="client@real-estate.io"
                        leftIcon={<Mail className="h-4 w-4" />}
                        required
                        rules={{
                          required: 'Email address is required',
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Enter a valid email address',
                          },
                        }}
                      />

                      <RHFInput
                        name="password"
                        type="password"
                        label="Deal Room Access PIN"
                        placeholder="Min 8 chars, 1 uppercase, 1 number"
                        required
                        rules={{
                          required: 'Access password is required',
                          minLength: { value: 8, message: 'Must be at least 8 characters' },
                          validate: (val) =>
                            (/[A-Z]/.test(val) && /\d/.test(val)) ||
                            'Include at least one uppercase letter and one number',
                        }}
                      />

                      <RHFSelect
                        name="assetClass"
                        label="Property Asset Class"
                        options={ASSET_CLASS_OPTIONS}
                        required
                        rules={{ required: 'Please select a property asset class' }}
                      />

                      <RHFMultiSelect
                        name="roles"
                        label="Assigned Deal Team Roles"
                        options={BROKERAGE_ROLE_OPTIONS}
                        required
                        maxVisibleTags={2}
                        rules={{
                          validate: (vals) =>
                            vals.length > 0 || 'Assign at least one brokerage team role',
                        }}
                      />

                      <RHFRadioGroup
                        name="contractType"
                        label="Mandate Agreement"
                        orientation="horizontal"
                        required
                        options={[
                          { value: 'exclusive', label: 'Exclusive Sale' },
                          { value: 'commercial-lease', label: 'Triple-Net Lease' },
                          { value: 'off-market', label: 'Private Pocket' },
                        ]}
                        rules={{ required: 'Select a mandate structure' }}
                      />

                      <RHFDatePicker
                        name="listingDate"
                        label="MLS Go-Live Date"
                        required
                        rules={{ required: 'Go-live date is required' }}
                      />

                      <RHFDateTimePicker
                        name="showingAt"
                        label="Private Showing Date & Time"
                        required
                        minuteStep={15}
                        rules={{ required: 'Schedule private showing date & time' }}
                      />

                      <div className="md:col-span-2">
                        <RHFTextarea
                          name="remarks"
                          label="Property Highlights & Broker Notes"
                          autoResize
                          maxLength={220}
                          placeholder="Key architectural features, cap rate, or buyer contingencies…"
                          required
                          rules={{
                            required: 'Listing highlights are required',
                            minLength: { value: 10, message: 'Write at least 10 characters' },
                          }}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <RHFFileUpload
                          name="documents"
                          label="Title Deed, Floorplan, or Proof of Funds"
                          variant="compact"
                          accept=".pdf,.png,.jpg,.jpeg"
                          maxFiles={3}
                          maxSizeBytes={5 * 1024 * 1024}
                          required
                          rules={{
                            validate: (files) =>
                              files.length > 0 || 'Attach at least one property or KYC document',
                          }}
                          onReplace={(prev, next) =>
                            toast.info('Document replaced', `"${prev.name}" → "${next.name}"`)
                          }
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-2">
                        <RHFCheckbox
                          name="acceptPolicy"
                          label="I confirm title ownership & brokerage disclosure terms"
                          rules={{
                            validate: (checked) =>
                              checked === true || 'Disclosure confirmation is required',
                          }}
                        />
                        <RHFSwitch
                          name="instantAlerts"
                          size="sm"
                          label="Syndicate to luxury portals immediately"
                        />
                      </div>

                      {submittedPayload && (
                        <div className="md:col-span-2">
                          <Alert
                            variant="success"
                            title="Validated Mandate Payload"
                            dismissible
                            onDismiss={() => setSubmittedPayload(null)}
                          >
                            <pre className="mt-2 max-h-48 overflow-auto rounded-xl bg-ui-card/80 p-3 text-xs text-ui-text">
                              {submittedPayload}
                            </pre>
                          </Alert>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          inquiryForm.reset();
                          setSubmittedPayload(null);
                        }}
                      >
                        Reset Form
                      </Button>
                      <Button type="submit">Validate &amp; Submit</Button>
                    </CardFooter>
                  </Form>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Floating Inputs &amp; Textarea</CardTitle>
                    <CardDescription>Click any empty field to watch the label glide above the top border.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="First Name"
                        placeholder="Enter first name"
                        required
                        value={demoFirstName}
                        onChange={(e) => setDemoFirstName(e.target.value)}
                      />
                      <Input
                        label="Last Name"
                        placeholder="Enter last name"
                        required
                        value={demoLastName}
                        onChange={(e) => setDemoLastName(e.target.value)}
                      />
                    </div>
                    <Input
                      label="Brokerage Email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      leftIcon={<Mail className="h-4 w-4" />}
                      helperText="Used for MLS syndication and escrow notifications."
                    />
                    <Input
                      label="Deal Room Password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      helperText="Click the eye icon to toggle visibility."
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="MLS Slug (Error)"
                        defaultValue="invalid-mls!"
                        error="Only lowercase letters, numbers, and hyphens allowed."
                      />
                      <Input
                        label="Verifying Parcel"
                        defaultValue="Checking registry…"
                        loading
                      />
                    </div>
                    <Textarea
                      label="Executive Property Summary"
                      autoResize
                      maxLength={180}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      helperText="Auto-resizes with live character counter."
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Floating Select, MultiSelect &amp; Dates</CardTitle>
                    <CardDescription>Searchable comboboxes, multi-tag pills, and date/time pickers.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select
                      label="Asset Class"
                      options={ASSET_CLASS_OPTIONS}
                      value={assetClass}
                      onChange={setAssetClass}
                      required
                      helperText="Supports keyboard navigation (↑/↓/Enter/Esc) and search."
                    />
                    <MultiSelect
                      label="Deal Team Roles"
                      options={BROKERAGE_ROLE_OPTIONS}
                      value={roles}
                      onChange={setRoles}
                      maxVisibleTags={2}
                      helperText="Remove individual role pills or clear all at once."
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <DatePicker
                        label="Listing Launch Date"
                        value={singleDate}
                        onChange={setSingleDate}
                      />
                      <DateRangePicker
                        label="Lease / Escrow Window"
                        value={dateRange}
                        onChange={setDateRange}
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <DateTimePicker
                        label="Showing Slot (12h)"
                        value={showingDateTime}
                        onChange={setShowingDateTime}
                        timeFormat="12h"
                        minuteStep={15}
                        required
                      />
                      <DateTimePicker
                        label="Offer Cutoff (24h)"
                        value={cutoffDateTime24}
                        onChange={setCutoffDateTime24}
                        timeFormat="24h"
                        minuteStep={5}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Checkbox, RadioGroup &amp; Switch</CardTitle>
                    <CardDescription>Accessible selection controls for listing visibility and compliance.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 md:grid-cols-3">
                    <div className="space-y-3">
                      <Checkbox
                        label="Instant buyer offer alerts"
                        description="Notify listing partner via email & SMS when LOIs arrive."
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                      />
                      <Checkbox
                        label="Partial portfolio selection"
                        description="Click to toggle indeterminate mixed state."
                        checked={!indeterminateCheck}
                        indeterminate={indeterminateCheck}
                        onChange={() => setIndeterminateCheck((v) => !v)}
                      />
                      <Checkbox label="Title verified (Locked)" disabled checked readOnly />
                    </div>

                    <RadioGroup
                      label="Listing Distribution Tier"
                      value={contractType}
                      onChange={setContractType}
                      options={[
                        { value: 'exclusive', label: 'Exclusive Mandate', description: 'Full MLS + global portals' },
                        { value: 'commercial-lease', label: 'Commercial Lease', description: 'Triple-Net corporate feed' },
                        { value: 'off-market', label: 'Private Off-Market', description: 'Invite-only investor vault' },
                      ]}
                    />

                    <div className="space-y-3.5">
                      <Switch
                        size="sm"
                        label="Auto-syndicate to portals"
                        description="Small switch"
                        checked={autoSyndicate}
                        onCheckedChange={setAutoSyndicate}
                      />
                      <Switch
                        size="md"
                        label="Watermark listing photography"
                        description="Medium switch (default)"
                        defaultChecked
                      />
                      <Switch
                        size="lg"
                        label="Private investor data room"
                        description="Large switch"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                  <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Property Media, Floorplans &amp; Deed Upload</CardTitle>
                      <CardDescription>
                        Drag &amp; drop brochures, floorplans, and title documents with live progress and in-place replacement.
                      </CardDescription>
                    </div>
                    <Button size="sm" variant="primary" onClick={uploadModal.open}>
                      Open Upload Modal
                    </Button>
                  </CardHeader>
                  <CardContent className="grid gap-6 lg:grid-cols-2">
                    <FileUpload
                      label="Property Brochures, Floorplans & Disclosures"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                      maxFiles={6}
                      maxSizeBytes={5 * 1024 * 1024}
                      files={uploadedDocs}
                      onFilesChange={setUploadedDocs}
                      onUpload={simulateUpload}
                      onReplace={(prev, next) => {
                        toast.info('File replaced', `"${prev.name}" → "${next.name}"`);
                      }}
                      onReject={(rejections) => {
                        toast.error('File rejected', rejections[0]?.message);
                      }}
                      onRetry={(item) => {
                        setUploadedDocs((prev) =>
                          prev.map((f) =>
                            f.id === item.id
                              ? { ...f, status: 'uploading', progress: 20, errorMessage: undefined }
                              : f,
                          ),
                        );
                        simulateUpload([item]);
                      }}
                      onPreview={(item) => {
                        toast.info('Previewing document', `${item.name}`);
                      }}
                      helperText="Drop any image or PDF to test live upload progress."
                    />

                    <div className="space-y-5">
                      <FileUpload
                        variant="compact"
                        multiple={false}
                        accept="image/*"
                        maxSizeBytes={2 * 1024 * 1024}
                        label="Brokerage Agency Brand Mark (Compact)"
                        description="Upload PNG, JPG, or SVG agency emblem"
                        files={logoFiles}
                        onFilesChange={setLogoFiles}
                        helperText="Compact single-file uploader for agency logos and avatars."
                      />

                      <Divider label="Verified Closing Vault (Read-Only)" />

                      <FileList
                        layout="grid"
                        files={[
                          {
                            id: 'existing-1',
                            name: 'Signed-Escrow-Instructions-2026.pdf',
                            size: 980_400,
                            type: 'application/pdf',
                            status: 'uploaded',
                            url: '#escrow',
                          },
                          {
                            id: 'existing-2',
                            name: 'Rent-Roll-Q4-Portfolio.xlsx',
                            size: 312_000,
                            type: 'application/vnd.ms-excel',
                            status: 'uploaded',
                            url: '#rentroll',
                          },
                        ]}
                        onPreview={(item) => toast.info('Opening vault file', item.name)}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* SECTION 3: DATA DISPLAY */}
            {activeSection === 'data-display' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Typography variant="h3">Property Inventory DataTable</Typography>
                    <Typography variant="body-sm" tone="muted">
                      Global search, per-column filters, multi-column sort, bulk selection, and pagination.
                    </Typography>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch size="sm" label="Loading skeleton" checked={tableLoading} onCheckedChange={setTableLoading} />
                    <Switch size="sm" label="Empty state" checked={tableEmpty} onCheckedChange={setTableEmpty} />
                  </div>
                </div>

                <DataTable<PropertyRow>
                  data={tableEmpty ? [] : SAMPLE_PROPERTIES}
                  columns={columns}
                  isLoading={tableLoading}
                  selectionMode="multiple"
                  selectedRowKeys={selectedPropertyIds}
                  onSelectionChange={(keys) => setSelectedPropertyIds(keys)}
                  sorting={sorting}
                  onSortingChange={setSorting}
                  defaultPageSize={10}
                  toolbarActions={
                    <Button
                      size="sm"
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setModalSize('md');
                        modal.open();
                      }}
                    >
                      Add Property
                    </Button>
                  }
                  emptyState={
                    <EmptyState
                      icon={<Building2 className="h-6 w-6 text-ui-muted" />}
                      title="No properties match your filters"
                      description="Clear active search criteria or publish a new listing to your Real-Estate portfolio."
                      action={
                        <Button size="sm" onClick={() => setTableEmpty(false)}>
                          Restore Sample Portfolio
                        </Button>
                      }
                    />
                  }
                />

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Status Badges &amp; Removable Filter Chips</CardTitle>
                      <CardDescription>Listing states, dot indicators, and interactive filter tags.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="default" dot>Exclusive</Badge>
                        <Badge variant="success" dot>Listed</Badge>
                        <Badge variant="warning" dot>Under Offer</Badge>
                        <Badge variant="danger" dot>Off Market</Badge>
                        <Badge variant="info" dot>In Escrow</Badge>
                        <Badge variant="outline">MLS Verified</Badge>
                      </div>
                      <Divider label="Removable Amenity Tags" />
                      <div className="flex flex-wrap items-center gap-2">
                        {removableTags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="default"
                            onClose={() => setRemovableTags((prev) => prev.filter((t) => t !== tag))}
                          >
                            {tag}
                          </Badge>
                        ))}
                        {removableTags.length === 0 && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setRemovableTags(['Verified Title', 'Waterfront', 'Exclusive Mandate'])}
                          >
                            Restore tags
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Broker &amp; Client Avatars</CardTitle>
                      <CardDescription>Sizes xs–xl with initials fallback and live presence dots.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-end gap-4">
                      <Avatar name="Zara Siddiqui" size="xs" status="online" />
                      <Avatar name="Omar Farooq" size="sm" status="away" />
                      <Avatar name="Elena Rostova" size="md" status="busy" />
                      <Avatar name="Managing Broker" size="lg" status="online" />
                      <Avatar name="Real Estate Group" size="xl" status="offline" />
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* SECTION 4: NAVIGATION */}
            {activeSection === 'navigation' && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Tabs (Underline &amp; Pill Variants)</CardTitle>
                    <CardDescription>Keyboard arrow navigation (←/→/Home/End), disabled states, and live counters.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <Tabs
                      variant="underline"
                      value={underlineTab}
                      onChange={setUnderlineTab}
                      items={[
                        {
                          value: 'for-sale',
                          label: 'For Sale',
                          badge: 18,
                          content: (
                            <Typography variant="body" tone="muted">
                              18 active residential and penthouse mandates syndicated across luxury portals.
                            </Typography>
                          ),
                        },
                        {
                          value: 'commercial',
                          label: 'Commercial Leases',
                          badge: 7,
                          content: (
                            <Typography variant="body" tone="muted">
                              7 Class-A office and retail spaces available with triple-net lease structures.
                            </Typography>
                          ),
                        },
                        {
                          value: 'escrow',
                          label: 'In Escrow',
                          badge: 'Live',
                          content: (
                            <Typography variant="body" tone="muted">
                              Track earnest money deposits, appraisal contingencies, and closing wires.
                            </Typography>
                          ),
                        },
                        { value: 'archived', label: 'Off-Market Vault', disabled: true },
                      ]}
                    />

                    <Divider />

                    <Tabs
                      variant="pill"
                      value={pillTab}
                      onChange={setPillTab}
                      items={[
                        { value: 'all', label: 'All Offices', badge: 24 },
                        { value: 'active', label: 'Active Listings', badge: 19 },
                        { value: 'offer', label: 'Under Offer', badge: 4 },
                        { value: 'sold', label: 'Closed', badge: 1 },
                      ]}
                    />
                  </CardContent>
                </Card>

                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Standalone Pagination</CardTitle>
                      <CardDescription>Reusable pagination bar with item range summary and page-size selector.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Pagination
                        totalItems={240}
                        page={standalonePage}
                        pageSize={standalonePageSize}
                        onPageChange={setStandalonePage}
                        onPageSizeChange={setStandalonePageSize}
                      />
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Breadcrumbs &amp; DropdownMenu</CardTitle>
                      <CardDescription>Default, contained, pill, collapsible paths, and action menus with Lucide icons.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-3">
                        <Breadcrumbs
                          showHomeIcon
                          items={[
                            { label: 'Portfolio', onClick: () => toast.info('Navigated to Portfolio') },
                            { label: 'Developments', onClick: () => toast.info('Navigated to Developments') },
                            { label: 'Marina Crest Tower A' },
                          ]}
                        />

                        <Breadcrumbs
                          variant="contained"
                          size="sm"
                          showHomeIcon
                          separator={<span className="text-ui-secondary">/</span>}
                          items={[
                            { label: 'Real-Estate', href: '#home' },
                            { label: 'Commercial', href: '#commercial' },
                            { label: 'Harborview Suite 800' },
                          ]}
                        />

                        <Breadcrumbs
                          variant="pill"
                          size="sm"
                          maxItems={3}
                          items={[
                            { label: 'Home', onClick: () => toast.info('Home') },
                            { label: 'North America', onClick: () => toast.info('Region') },
                            { label: 'New York', onClick: () => toast.info('Market') },
                            { label: 'Midtown', onClick: () => toast.info('District') },
                            { label: '420 Park Ave', onClick: () => toast.info('Building') },
                            { label: 'Penthouse 42A' },
                          ]}
                        />
                      </div>

                      <Divider />

                      <DropdownMenu
                        align="left"
                        trigger={<Button variant="outline">Listing Actions ▾</Button>}
                        items={[
                          { type: 'label', label: 'Portfolio Actions' },
                          {
                            id: 'export',
                            label: 'Export MLS Feed (CSV)',
                            icon: <Download className="h-3.5 w-3.5" />,
                            shortcut: '⌘E',
                            onSelect: () => toast.info('Exporting MLS CSV…'),
                          },
                          {
                            id: 'duplicate',
                            label: 'Clone Listing Template',
                            icon: <Copy className="h-3.5 w-3.5" />,
                            onSelect: () => toast.success('Listing template cloned'),
                          },
                          { type: 'divider' },
                          {
                            id: 'delete',
                            label: 'Archive Listing',
                            icon: <Trash2 className="h-3.5 w-3.5" />,
                            destructive: true,
                            onSelect: () => toast.error('Listing moved to archive'),
                          },
                        ]}
                      />
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* SECTION 5: FEEDBACK & OVERLAYS */}
            {activeSection === 'feedback' && (
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle>Modal / Dialog &amp; Drawer / Sheet</CardTitle>
                      <CardDescription>Accessible overlays with focus trap, Escape key, and backdrop close.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                          <Button
                            key={sz}
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setModalSize(sz);
                              modal.open();
                            }}
                          >
                            Listing Modal ({sz})
                          </Button>
                        ))}
                        <Button size="sm" variant="secondary" onClick={uploadModal.open}>
                          Escrow Vault Modal
                        </Button>
                      </div>
                      <Divider />
                      <div className="flex flex-wrap gap-2">
                        <Button variant="primary" onClick={rightDrawer.open}>
                          Open Theme Studio Drawer
                        </Button>
                        <Button variant="outline" onClick={leftDrawer.open}>
                          Open Quick Filter Drawer
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Toast Notifications</CardTitle>
                      <CardDescription>Hover any toast notification to pause its auto-dismiss timer.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() =>
                          toast.success('Offer Accepted', 'Skyline Penthouse 42A entered 30-day escrow.')
                        }
                      >
                        Success Toast
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() =>
                          toast.error('Wire Verification Pending', 'Escrow #ESC-4092 requires swift confirmation.')
                        }
                      >
                        Error Toast
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          toast.warning('Lease Expiring Soon', 'Harborview Suite 800 renews in 14 days.')
                        }
                      >
                        Warning Toast
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          toast.info('Private Tour Booked', 'Tomorrow at 11:30 AM with Zara Siddiqui.')
                        }
                      >
                        Info Toast
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Inline Callout Alerts</CardTitle>
                    <CardDescription>Contextual status banners driven by semantic CSS tokens.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {showDismissibleAlert && (
                      <Alert
                        variant="info"
                        title="White-Label Brokerage Branding Ready"
                        description="Every component automatically inherits your agency's primary and accent CSS tokens."
                        dismissible
                        onDismiss={() => setShowDismissibleAlert(false)}
                      />
                    )}
                    <Alert
                      variant="success"
                      title="MLS Syndication Connected"
                      description="142 residential and commercial listings are synced in real time."
                    />
                    <Alert
                      variant="warning"
                      title="Appraisal Contingency Window"
                      description="2 active escrows have inspection sign-off deadlines within 48 hours."
                    />
                    <Alert
                      variant="danger"
                      title="Compliance Hold"
                      description="Missing KYC beneficial-ownership declaration on Deal #OFFER-2026-112."
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Skeletons &amp; Spinners</CardTitle>
                    <CardDescription>Placeholder shimmer blocks and loading indicators.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-6 md:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <Skeleton variant="circular" width={44} height={44} />
                      <div className="flex-1 space-y-2">
                        <Skeleton variant="text" className="h-4 w-1/2" />
                        <Skeleton variant="text" lines={3} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Spinner size="xs" tone="primary" />
                      <Spinner size="sm" tone="secondary" />
                      <Spinner size="md" tone="primary" />
                      <Spinner size="lg" tone="secondary" />
                      <Spinner size="xl" tone="primary" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* SECTION 6: ANALYTICS */}
            {activeSection === 'analytics' && <AnalyticsSection />}

            {/* SECTION 7: CALENDAR & MEDIA */}
            {activeSection === 'calendar-media' && <CalendarMediaSection />}

            {/* SECTION 8: ESCROW & COMMS */}
            {activeSection === 'comms-workflow' && (
              <CommsWorkflowSection
                notifications={notifications}
                onMarkRead={(id) =>
                  setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
                }
                onMarkAllRead={() =>
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                }
                onDismissNotification={(id) =>
                  setNotifications((prev) => prev.filter((n) => n.id !== id))
                }
              />
            )}
          </main>
        </div>
      </div>

      {/* Create Property Listing Modal */}
      <Modal
        open={modal.isOpen}
        onClose={modal.close}
        size={modalSize}
        title={`Publish Property Listing (${modalSize.toUpperCase()})`}
        description="Floating-label fields validated with react-hook-form."
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                modalListingForm.reset();
                modal.close();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" form="modal-listing-form">
              Publish Listing
            </Button>
          </>
        }
      >
        <Form
          id="modal-listing-form"
          form={modalListingForm}
          className="space-y-4"
          onSubmit={(values) => {
            modal.close();
            toast.success(
              'Property Published',
              `${values.propertyTitle} (${values.supportingDocs.length} deed file attached).`,
            );
            modalListingForm.reset();
          }}
        >
          <RHFInput
            name="propertyTitle"
            label="Property Title"
            placeholder="e.g. Skyline Penthouse 42A"
            required
            rules={{
              required: 'Property title is required',
              minLength: { value: 3, message: 'At least 3 characters required' },
            }}
          />
          <RHFInput
            name="contactEmail"
            type="email"
            label="Listing Agent Email"
            placeholder="agent@real-estate.io"
            leftIcon={<Mail className="h-4 w-4" />}
            required
            rules={{
              required: 'Agent email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' },
            }}
          />
          <RHFSelect
            name="assetClass"
            label="Asset Class"
            options={ASSET_CLASS_OPTIONS}
            required
            rules={{ required: 'Select an asset class' }}
          />
          <RHFDateTimePicker
            name="openHouseAt"
            label="First Open House Date & Time"
            required
            rules={{ required: 'Select open house date & time' }}
          />
          <RHFFileUpload
            name="supportingDocs"
            variant="compact"
            multiple={false}
            label="Title Deed or Floorplan PDF"
            accept=".pdf,.png,.jpg,.jpeg"
            description="Upload verified floorplan or title deed"
            required
            rules={{
              validate: (files) => files.length > 0 || 'Attach a floorplan or title document',
            }}
            onReplace={(prev, next) =>
              toast.info('Document replaced', `"${prev.name}" → "${next.name}"`)
            }
          />
        </Form>
      </Modal>

      {/* Escrow Vault Upload Modal */}
      <Modal
        open={uploadModal.isOpen}
        onClose={uploadModal.close}
        size="lg"
        title="Escrow & Property Document Vault"
        description="Upload floorplans, title deeds, and signed disclosures."
        footer={
          <>
            <Button variant="outline" onClick={uploadModal.close}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                uploadModal.close();
                toast.success(
                  'Vault Updated',
                  `${modalFiles.length} document${modalFiles.length === 1 ? '' : 's'} saved.`,
                );
              }}
            >
              Save to Vault ({modalFiles.length})
            </Button>
          </>
        }
      >
        <FileUpload
          label="Escrow & Property Files"
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
          maxFiles={5}
          maxSizeBytes={10 * 1024 * 1024}
          files={modalFiles}
          onFilesChange={setModalFiles}
          onUpload={simulateModalUpload}
          onReplace={(prev, next) => {
            toast.info('Replaced file', `"${prev.name}" → "${next.name}"`);
          }}
          onReject={(rejections) => {
            toast.error('Upload error', rejections[0]?.message);
          }}
          helperText="Accepted: PDF, Word, PNG, JPG, WebP up to 10 MB each."
        />
      </Modal>

      {/* Right Drawer (Theme Studio) */}
      <Drawer
        open={rightDrawer.isOpen}
        onClose={rightDrawer.close}
        side="right"
        size="md"
        title="Theme studio"
        description="Adjust colors for this session."
        footer={
          <>
            <Button variant="outline" onClick={resetTheme}>
              Reset Defaults
            </Button>
            <Button onClick={rightDrawer.close}>Done</Button>
          </>
        }
      >
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Color themes</legend>
            <div className="flex flex-wrap gap-2"><ThemePresets /></div>
          </fieldset>
          <ColorPicker label="Accent color" value={theme.gold}
            onChange={color => updateTheme({gold: color, ring: color})} />
          <ColorPicker label="Primary color" value={theme.navy}
            swatches={THEME_PRESETS.map(t => t.swatch)}
            onChange={color => updateTheme({navy: color, text: color})} />
          <div className="bg-ui-primary-gradient rounded-2xl p-4 text-ui-primary-foreground">
            <div className="text-xs font-medium uppercase tracking-wider opacity-75">Live Workspace Preview</div>
            <div className="mt-1 text-lg font-semibold">Real-Estate Portfolio Cloud</div>
            <p className="mt-1 text-xs opacity-80">
              Primary {theme.navy} • Accent {theme.gold}
            </p>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-ui-line bg-ui-bg p-3 text-xs text-ui-text">
            {JSON.stringify(
              {
                navy: theme.navy,
                navy2: theme.navy2,
                gold: theme.gold,
                gold2: theme.gold2,
                bg: theme.bg,
                card: theme.card,
                line: theme.line,
                muted: theme.muted,
              },
              null,
              2,
            )}
          </pre>
        </div>
      </Drawer>

      {/* Left Drawer */}
      <Drawer
        open={leftDrawer.isOpen}
        onClose={leftDrawer.close}
        side="left"
        size="sm"
        title="Quick Inventory Filters"
        description="Filter active listings by asset class and availability."
        footer={<Button onClick={leftDrawer.close}>Apply Filters</Button>}
      >
        <div className="space-y-4">
          <Select
            label="Asset Class"
            options={ASSET_CLASS_OPTIONS}
            value={assetClass}
            onChange={setAssetClass}
          />
          <DatePicker label="Listed After" value={singleDate} onChange={setSingleDate} />
          <Switch label="Verified title properties only" defaultChecked />
        </div>
      </Drawer>
    </div>
  );
}
