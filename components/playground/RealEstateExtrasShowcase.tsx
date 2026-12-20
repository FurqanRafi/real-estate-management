'use client';

import { useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  DollarSign,
  Percent,
  Plus,
} from 'lucide-react';
import {
  Accordion,
  ActivityFeed,
  ApprovalPanel,
  Autocomplete,
  Badge,
  Button,
  Calendar,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Chart,
  ChatWindow,
  DealPipelineBoard,
  EventCalendar,
  FilePreview,
  FilterPanel,
  ImportExport,
  MortgageCalculator,
  NotificationCenter,
  PDFViewer,
  ProgressBar,
  PropertyCard,
  PropertyTourScheduler,
  RichTextEditor,
  SearchInput,
  StatCard,
  StatusTimeline,
  Stepper,
  UnitInventoryGrid,
  VideoPlayer,
  useToast,
  type ApprovalStatus,
  type BuildingUnit,
  type CalendarEvent,
  type ChatMessage,
  type FilterValues,
  type NotificationItem,
  type PropertyListing,
  type RealEstateDealItem,
} from '@repo/ui';

function buildSamplePdfDataUri(): string {
  const pdf = `%PDF-1.1
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 104 >> stream
BT /F1 18 Tf 54 720 Td (Real-Estate SaaS - Purchase Agreement) Tj /F1 12 Tf 0 -28 Td (Skyline Penthouse Unit 42A - Escrow Contract) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000395 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
465
%%EOF`;
  return `data:application/pdf;base64,${btoa(pdf)}`;
}

const FEATURED_PROPERTIES: PropertyListing[] = [
  {
    id: 'PROP-42A',
    title: 'Skyline Glass Penthouse — 42A',
    address: '420 Park Avenue, Midtown',
    city: 'New York, NY',
    price: 2_450_000,
    pricePeriod: 'total',
    status: 'for-sale',
    propertyType: 'Luxury Penthouse',
    beds: 4,
    baths: 4.5,
    areaSqft: 3_420,
    verified: true,
    featured: true,
    agentName: 'Zara Siddiqui',
    agentRole: 'Senior Listing Partner',
    listedAgo: 'Listed 2d ago',
  },
  {
    id: 'PROP-108',
    title: 'Harborview Class-A Office Suite',
    address: '88 Financial District Blvd',
    city: 'San Francisco, CA',
    price: 18_500,
    pricePeriod: 'month',
    status: 'for-lease',
    propertyType: 'Commercial Office',
    beds: undefined,
    baths: 3,
    areaSqft: 5_180,
    verified: true,
    agentName: 'Omar Farooq',
    agentRole: 'Commercial Director',
    listedAgo: 'Updated 4h ago',
  },
  {
    id: 'PROP-219',
    title: 'The Courtyard Modern Villa #14',
    address: '1420 Palm Crest Drive',
    city: 'Austin, TX',
    price: 1_190_000,
    pricePeriod: 'total',
    status: 'under-offer',
    propertyType: 'Single-Family Villa',
    beds: 5,
    baths: 4,
    areaSqft: 4_100,
    verified: true,
    agentName: 'Elena Rostova',
    agentRole: 'Private Client Advisor',
    listedAgo: 'Offer in review',
  },
];

const SAMPLE_TOWER_UNITS: BuildingUnit[] = [
  { id: 'u-1201', unitNumber: '1201', floor: 12, layout: '4 BHK Sky Villa', areaSqft: 3_250, price: 1_890_000, facing: 'South-West Marina View', status: 'available' },
  { id: 'u-1202', unitNumber: '1202', floor: 12, layout: '3 BHK Corner', areaSqft: 2_410, price: 1_340_000, facing: 'West Waterfront', status: 'reserved' },
  { id: 'u-1203', unitNumber: '1203', floor: 12, layout: '3 BHK Duplex', areaSqft: 2_580, price: 1_460_000, facing: 'North Skyline', status: 'available' },
  { id: 'u-1204', unitNumber: '1204', floor: 12, layout: '2 BHK Executive', areaSqft: 1_640, price: 920_000, facing: 'East Courtyard', status: 'sold' },
  { id: 'u-1101', unitNumber: '1101', floor: 11, layout: '3 BHK Corner', areaSqft: 2_410, price: 1_295_000, facing: 'South-West Marina View', status: 'available' },
  { id: 'u-1102', unitNumber: '1102', floor: 11, layout: '2 BHK Executive', areaSqft: 1_640, price: 895_000, facing: 'West Waterfront', status: 'leased' },
  { id: 'u-1103', unitNumber: '1103', floor: 11, layout: '2 BHK Study', areaSqft: 1_780, price: 965_000, facing: 'North Skyline', status: 'available' },
  { id: 'u-1104', unitNumber: '1104', floor: 11, layout: '1 BHK Loft', areaSqft: 1_120, price: 640_000, facing: 'East Courtyard', status: 'sold' },
  { id: 'u-1001', unitNumber: '1001', floor: 10, layout: '3 BHK Residence', areaSqft: 2_380, price: 1_250_000, facing: 'South-West Marina View', status: 'reserved' },
  { id: 'u-1002', unitNumber: '1002', floor: 10, layout: '2 BHK Executive', areaSqft: 1_640, price: 880_000, facing: 'West Waterfront', status: 'available' },
  { id: 'u-1003', unitNumber: '1003', floor: 10, layout: '2 BHK Executive', areaSqft: 1_640, price: 875_000, facing: 'North Skyline', status: 'leased' },
  { id: 'u-1004', unitNumber: '1004', floor: 10, layout: '1 BHK Studio+', areaSqft: 980, price: 560_000, facing: 'East Courtyard', status: 'available' },
];

const PIPELINE_DEALS: RealEstateDealItem[] = [
  { id: 'd-1', buyerName: 'Apex Capital Partners', propertyTitle: 'Harborview Suite #800', value: 3_400_000, stage: 'lead', probability: 25, agentName: 'Omar Farooq', updatedAgo: '18m ago' },
  { id: 'd-2', buyerName: 'Tariq & Nadia Alvi', propertyTitle: 'Marina Crest #1101', value: 1_295_000, stage: 'tour', probability: 45, agentName: 'Zara Siddiqui', updatedAgo: '1h ago' },
  { id: 'd-3', buyerName: 'Liam Henderson', propertyTitle: 'Courtyard Villa #14', value: 1_190_000, stage: 'offer', probability: 70, agentName: 'Elena Rostova', updatedAgo: '3h ago' },
  { id: 'd-4', buyerName: 'Meridian Retail Group', propertyTitle: 'SoHo Flagship Corner', value: 4_850_000, stage: 'escrow', probability: 88, agentName: 'Omar Farooq', updatedAgo: 'Yesterday' },
  { id: 'd-5', buyerName: 'Dr. Hannah Lindqvist', propertyTitle: 'Skyline Residence #38B', value: 2_120_000, stage: 'closed', probability: 100, agentName: 'Zara Siddiqui', updatedAgo: '2d ago' },
];

const CLOSING_VOLUME_CHART = [
  { label: 'Jan', value: 420, secondaryValue: 310 },
  { label: 'Feb', value: 515, secondaryValue: 365 },
  { label: 'Mar', value: 490, secondaryValue: 410 },
  { label: 'Apr', value: 640, secondaryValue: 485 },
  { label: 'May', value: 720, secondaryValue: 540 },
  { label: 'Jun', value: 835, secondaryValue: 620 },
];

const PORTFOLIO_MIX = [
  { label: 'Luxury Residential', value: 46 },
  { label: 'Commercial Office', value: 28 },
  { label: 'Retail & Mixed-Use', value: 16 },
  { label: 'Industrial Logistics', value: 10 },
];

const AUTOCOMPLETE_PROPERTIES = [
  { value: 'PROP-42A', label: 'PROP-42A • Skyline Glass Penthouse', subtitle: 'Midtown NY • $2,450,000 • 4 Bed' },
  { value: 'PROP-108', label: 'PROP-108 • Harborview Class-A Office', subtitle: 'San Francisco • $18,500/mo • 5,180 sqft' },
  { value: 'PROP-219', label: 'PROP-219 • The Courtyard Villa #14', subtitle: 'Austin TX • $1,190,000 • Under Offer' },
  { value: 'PROP-305', label: 'PROP-305 • Marina Crest Sky Villa #1201', subtitle: 'Waterfront • $1,890,000 • Available' },
  { value: 'PROP-412', label: 'PROP-412 • SoHo Retail Corner Unit', subtitle: 'Downtown • $4,850,000 • In Escrow' },
];

export function RealEstateSuiteSection() {
  const toast = useToast();
  const [selectedTourProperty, setSelectedTourProperty] = useState<PropertyListing>(
    FEATURED_PROPERTIES[0],
  );

  return (
    <div className="space-y-6">
      {/* Property Listing Cards */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-ui-text">
              PropertyCard — Residential &amp; Commercial Listings
            </h2>
            <p className="text-xs text-ui-muted">
              Minimalist listing cards with verified status, $/sqft calculation, save toggle, and instant tour trigger.
            </p>
          </div>
          <Badge variant="default" size="sm">
            @repo/ui Real-Estate Suite
          </Badge>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {FEATURED_PROPERTIES.map((prop, idx) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              defaultSaved={idx === 0}
              onToggleSave={(_, saved) =>
                toast.info(saved ? 'Saved to Shortlist' : 'Removed from Shortlist', prop.title)
              }
              onScheduleTour={(p) => {
                setSelectedTourProperty(p);
                toast.info('Tour Scheduler Focused', `Selected ${p.title}`);
              }}
              onSelect={(p) =>
                toast.success(
                  p.title,
                  `${p.address}, ${p.city} • ${p.areaSqft.toLocaleString()} sqft`,
                )
              }
            />
          ))}
        </div>
      </div>

      {/* Tower Unit Inventory Stacking Plan */}
      <UnitInventoryGrid
        projectName="Marina Crest Residences"
        towerName="Tower A"
        units={SAMPLE_TOWER_UNITS}
        onReserveUnit={(unit) =>
          toast.success(
            `Unit #${unit.unitNumber} Placed on 48h Hold`,
            `${unit.layout} • $${unit.price.toLocaleString()}`,
          )
        }
      />

      {/* Mortgage Calculator + Private Tour Scheduler */}
      <div className="grid gap-6 xl:grid-cols-2">
        <MortgageCalculator
          defaultPrice={selectedTourProperty.pricePeriod === 'month' ? 1_250_000 : selectedTourProperty.price}
          onPreQualify={({ propertyPrice, loanAmount, monthlyTotal }) =>
            toast.success(
              'Buyer Financing Sheet Generated',
              `Price $${propertyPrice.toLocaleString()} • Loan $${loanAmount.toLocaleString()} • Est. $${monthlyTotal.toLocaleString()}/mo`,
            )
          }
        />

        <PropertyTourScheduler
          propertyTitle={selectedTourProperty.title}
          propertyAddress={`${selectedTourProperty.address}, ${selectedTourProperty.city}`}
          agentName={selectedTourProperty.agentName}
          agentTitle={selectedTourProperty.agentRole}
          onBookTour={({ mode, date, timeSlot, visitorName }) =>
            toast.success(
              'Private Showing Confirmed',
              `${visitorName} • ${mode === 'video' ? 'Live Video' : 'In-Person'} on ${date.fullLabel} at ${timeSlot}`,
            )
          }
        />
      </div>

      {/* Brokerage CRM Deal Pipeline */}
      <DealPipelineBoard
        deals={PIPELINE_DEALS}
        onStageChange={(dealId, nextStage) =>
          toast.info('Deal Stage Updated', `Deal ${dealId.toUpperCase()} moved to ${nextStage.toUpperCase()}`)
        }
      />
    </div>
  );
}

export function AnalyticsSection() {
  return (
    <div className="space-y-6">
      {/* StatCards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          tone="gradient"
          title="Portfolio Valuation"
          value="$48.6M"
          subtitle="142 Active Units Managed"
          icon={<Building2 className="h-5 w-5" />}
          trend={{ value: '+14.2%', direction: 'up', label: 'vs Q3' }}
          sparkline={[34, 37, 39, 42, 45, 48.6]}
        />
        <StatCard
          title="Occupancy Rate"
          value="94.2%"
          subtitle="Across 8 commercial & resi assets"
          icon={<Percent className="h-5 w-5" />}
          trend={{ value: '+2.8%', direction: 'up', label: 'this month' }}
          sparkline={[88, 89, 91, 92, 93, 94.2]}
        />
        <StatCard
          title="Monthly Lease Roll"
          value="$612,400"
          subtitle="97.4% collected on time"
          icon={<DollarSign className="h-5 w-5" />}
          trend={{ value: '+6.4%', direction: 'up', label: 'verified' }}
        />
        <StatCard
          title="Active Escrows"
          value="19"
          subtitle="Closing within 30 days"
          icon={<Clock className="h-5 w-5" />}
          trend={{ value: '+4', direction: 'up', label: 'since last week' }}
        />
      </div>

      {/* ProgressBars */}
      <Card>
        <CardHeader>
          <CardTitle>ProgressBar (Linear &amp; Circular)</CardTitle>
          <CardDescription>
            Track development sell-through, lease renewals, escrow milestones, and portfolio KPIs.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <ProgressBar label="Marina Crest Tower A — Units Sold" value={78} showValue tone="primary" />
            <ProgressBar label="Q4 Commercial Lease Renewals" value={92} showValue tone="success" size="md" />
            <ProgressBar label="Escrow Due-Diligence Completion" value={64} showValue tone="secondary" size="lg" />
            <ProgressBar label="Syncing MLS Listing Feed…" indeterminate tone="info" size="sm" />
          </div>
          <div className="flex flex-wrap items-center justify-around gap-4">
            <ProgressBar variant="circular" value={94} showValue label="Occupancy" tone="primary" size="md" />
            <ProgressBar variant="circular" value={71} showValue label="Lead-to-Tour" tone="secondary" size="md" />
            <ProgressBar variant="circular" value={97} showValue label="Rent Collected" tone="success" size="lg" />
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Chart
          type="bar"
          title="Closed Sales vs. Lease Volume ($K)"
          subtitle="Hover any column to inspect monthly brokerage performance"
          primaryLabel="Sales ($K)"
          secondaryLabel="Leasing ($K)"
          data={CLOSING_VOLUME_CHART}
        />
        <Chart
          type="area"
          title="Qualified Buyer & Tenant Inquiries"
          subtitle="Monthly inbound tours & pre-qualified leads"
          primaryLabel="Buyer Leads"
          secondaryLabel="Private Tours"
          data={CLOSING_VOLUME_CHART}
        />
        <div className="lg:col-span-2">
          <Chart
            type="donut"
            title="Portfolio Allocation by Asset Class (%)"
            subtitle="Interactive breakdown across managed real-estate holdings"
            data={PORTFOLIO_MIX}
          />
        </div>
      </div>

      {/* ActivityFeed & Accordion */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ActivityFeed
          title="Live Brokerage Deal Stream"
          headerAction={<Badge variant="success" dot size="sm">Live</Badge>}
          items={[
            {
              id: 'a1',
              actor: 'Zara Siddiqui',
              action: 'executed purchase contract on',
              target: 'Skyline Residence #38B',
              timestamp: '6 mins ago',
              tone: 'success',
              badge: <Badge variant="success" size="sm">$2.12M Closed</Badge>,
            },
            {
              id: 'a2',
              actor: 'Liam Henderson',
              action: 'submitted formal offer for',
              target: 'The Courtyard Villa #14',
              timestamp: '28 mins ago',
              tone: 'info',
            },
            {
              id: 'a3',
              actor: 'Escrow Compliance',
              action: 'requested updated appraisal on',
              target: 'Escrow #ESC-4092',
              description: 'Lender underwriting requested high-resolution inspection addendum.',
              timestamp: '1 hr ago',
              tone: 'warning',
            },
          ]}
        />

        <Card>
          <CardHeader>
            <CardTitle>Accordion (Closing &amp; Escrow Due Diligence)</CardTitle>
            <CardDescription>Collapsible transaction checklists supporting single or multiple open panels.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion
              type="multiple"
              variant="separated"
              defaultValue={['step-1']}
              items={[
                {
                  id: 'step-1',
                  title: '01 — Title Search & Lien Verification',
                  subtitle: '3 Documents • Verified',
                  badge: <Badge variant="success" size="sm">Cleared</Badge>,
                  content: 'Preliminary title report, municipal tax clearance, and HOA estoppel certificate verified cleanly.',
                },
                {
                  id: 'step-2',
                  title: '02 — Structural Inspection & Appraisal',
                  subtitle: '2 Reports • Scheduled',
                  badge: <Badge variant="info" size="sm">In Review</Badge>,
                  content: 'Independent structural engineering walkthrough and bank valuation report uploaded for buyer sign-off.',
                },
                {
                  id: 'step-3',
                  title: '03 — Final Settlement & Deed Recording (Locked)',
                  subtitle: 'Unlocks upon underwriting sign-off',
                  disabled: true,
                  content: 'Wire disbursement instructions and county deed recording.',
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function CalendarMediaSection() {
  const toast = useToast();
  const [selectedCalDate, setSelectedCalDate] = useState<Date>(() => new Date(2026, 11, 5));
  const pdfUrl = useMemo(() => buildSamplePdfDataUri(), []);

  const [today] = useState<Date>(() => new Date(2026, 11, 5));
  const sampleEvents = useMemo<CalendarEvent[]>(() => {
    const y = today.getFullYear();
    const m = today.getMonth();
    return [
      {
        id: 'ev-1',
        title: 'Private Penthouse Showing',
        date: new Date(y, m, Math.min(28, today.getDate())),
        time: '10:30 AM',
        category: 'viewing',
        property: 'PROP-42A',
        location: '420 Park Ave, Floor 42',
      },
      {
        id: 'ev-2',
        title: 'Weekend Broker Open House',
        date: new Date(y, m, Math.min(28, today.getDate() + 2)),
        time: '01:00 PM',
        category: 'open-house',
        property: 'PROP-219',
        description: 'Valet staging & printed floorplan brochures prepared.',
      },
      {
        id: 'ev-3',
        title: 'Structural & MEP Inspection',
        date: new Date(y, m, Math.min(28, today.getDate() + 4)),
        time: '09:00 AM',
        category: 'inspection',
        property: 'PROP-108',
        location: 'Harborview Suite 800',
      },
      {
        id: 'ev-4',
        title: 'Commercial Lease Renewal Cutoff',
        date: new Date(y, m, Math.max(1, today.getDate() - 2)),
        category: 'renewal',
        property: 'PROP-108',
        description: '90-day tenant renewal notice window.',
      },
      {
        id: 'ev-5',
        title: 'Escrow Wire & Key Handover',
        date: new Date(y, m, 15),
        time: '03:00 PM',
        category: 'closing',
        property: 'PROP-38B',
      },
    ];
  }, [today]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Calendar
          value={selectedCalDate}
          onChange={(d) => {
            setSelectedCalDate(d);
            toast.info('Date selected', d.toDateString());
          }}
          markers={sampleEvents.map((e) => ({
            date: e.date,
            label: e.title,
            tone:
              e.category === 'renewal'
                ? 'danger'
                : e.category === 'viewing'
                  ? 'info'
                  : e.category === 'closing'
                    ? 'success'
                    : 'secondary',
          }))}
        />

        <div className="lg:col-span-2">
          <EventCalendar
            events={sampleEvents}
            onEventClick={(ev) =>
              toast.info(ev.title, `${ev.category.toUpperCase()} • ${ev.property ?? 'Portfolio'}`)
            }
            toolbarAction={
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => toast.success('New Showing Slot Ready')}
              >
                Schedule Tour
              </Button>
            }
          />
        </div>
      </div>

      {/* FilePreview & PDFViewer */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FilePreview
          name="closing-checklist.md"
          mimeType="text/markdown"
          size={4_280}
          height={360}
          textContent={`# Escrow Closing Summary — PROP-42A\n\n- Earnest Money Deposit (10%): Verified in Escrow\n- Title & Lien Search: Cleared\n- Appraisal Valuation: $2,480,000\n- HOA Board Waiver: Approved\n\nFinal wire settlement scheduled 24 hours prior to key handover.`}
        />

        <PDFViewer
          src={pdfUrl}
          title="Purchase-Sale-Agreement-42A.pdf"
          height={360}
        />
      </div>

      {/* VideoPlayer */}
      <VideoPlayer
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        title="4K Architectural Walkthrough — Skyline Penthouse 42A"
        subtitle="Zara Siddiqui • Luxury Residential • Space to play/pause, ←/→ ±10s"
        chapters={[
          { id: 'c1', title: 'Private Elevator Foyer', timeSeconds: 0 },
          { id: 'c2', title: 'Double-Height Living Salon', timeSeconds: 2 },
          { id: 'c3', title: 'Panoramic Terrace Suite', timeSeconds: 4 },
        ]}
      />
    </div>
  );
}

export function CommsWorkflowSection({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDismissNotification,
}: {
  notifications: readonly NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDismissNotification: (id: string) => void;
}) {
  const toast = useToast();

  const [searchScope, setSearchScope] = useState('all');
  const [propertyPick, setPropertyPick] = useState('PROP-42A');
  const [filters, setFilters] = useState<FilterValues>({ status: 'for-sale' });
  const [listingHtml, setListingHtml] = useState(
    '<h3>Skyline Glass Penthouse — 42A</h3><p>Full-floor corner residence featuring <strong>12-foot floor-to-ceiling glass</strong>, private keyed elevator, and wrap-around terrace.</p>',
  );

  const [activeStep, setActiveStep] = useState(1);
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus>('pending');
  const [approvalNote, setApprovalNote] = useState<string | undefined>(undefined);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      senderName: 'Zara Siddiqui',
      content: 'Good morning! The seller reviewed your offer on Courtyard Villa #14 and shared a counter-term sheet.',
      timestamp: '09:40 AM',
      isOwn: false,
    },
    {
      id: 'm2',
      senderName: 'Liam Henderson',
      content: 'Thanks Zara — I attached our updated proof-of-funds letter and 30-day closing confirmation.',
      timestamp: '09:43 AM',
      isOwn: true,
      status: 'read',
      attachmentName: 'Proof-of-Funds-2026.pdf',
    },
  ]);

  const sendMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        senderName: 'Liam Henderson',
        content: text,
        timestamp: 'Just now',
        isOwn: true,
        status: 'sent',
      },
    ]);
  };

  return (
    <div className="space-y-6">
      {/* SearchInput & Autocomplete */}
      <Card>
        <CardHeader>
          <CardTitle>SearchInput &amp; MLS Autocomplete</CardTitle>
          <CardDescription>
            Scoped debounced portfolio search (press &ldquo;/&rdquo; to focus) and floating-label MLS lookup.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <SearchInput
              placeholder="Search properties, buyers, leases, agents…"
              shortcutHint="/"
              enableSlashShortcut
              scope={searchScope}
              onScopeChange={setSearchScope}
              scopes={[
                { value: 'all', label: 'All Assets' },
                { value: 'listings', label: 'Listings' },
                { value: 'buyers', label: 'Buyers' },
                { value: 'leases', label: 'Leases' },
              ]}
              onSearch={(q, sc) => {
                if (q.trim()) toast.info(`Searching ${sc ?? 'all'}`, `Query: "${q}"`);
              }}
            />
            <p className="text-xs text-ui-muted">Press `/` anywhere to jump straight into global MLS search.</p>
          </div>

          <Autocomplete
            label="MLS Property Lookup"
            options={AUTOCOMPLETE_PROPERTIES}
            value={propertyPick}
            onChange={(val) => setPropertyPick(val)}
            helperText="Floating label + highlighted text matches."
          />
        </CardContent>
      </Card>

      {/* FilterPanel */}
      <FilterPanel
        title="Property Inventory FilterPanel"
        values={filters}
        onChange={setFilters}
        onApply={(vals) =>
          toast.success('Inventory Filters Applied', `${Object.keys(vals).length} active filter(s)`)
        }
        fields={[
          { id: 'keyword', label: 'Neighborhood or MLS ID', type: 'text' },
          {
            id: 'status',
            label: 'Listing Status',
            type: 'select',
            options: [
              { value: 'for-sale', label: 'For Sale' },
              { value: 'for-lease', label: 'For Lease' },
              { value: 'under-offer', label: 'Under Offer' },
              { value: 'sold', label: 'Sold' },
            ],
          },
          {
            id: 'assetTypes',
            label: 'Asset Class',
            type: 'multiselect',
            options: [
              { value: 'penthouse', label: 'Luxury Penthouse' },
              { value: 'villa', label: 'Single-Family Villa' },
              { value: 'commercial', label: 'Commercial Office' },
            ],
          },
          { id: 'listedAfter', label: 'Listed After', type: 'date' },
          { id: 'verifiedOnly', label: 'Verified Title Only', type: 'boolean' },
        ]}
      />

      {/* RichTextEditor */}
      <Card>
        <CardHeader>
          <CardTitle>RichTextEditor (MLS Listing Description)</CardTitle>
          <CardDescription>Compose formatted property remarks, brochure copy, and investor memos.</CardDescription>
        </CardHeader>
        <CardContent>
          <RichTextEditor
            label="Public Listing Remarks"
            value={listingHtml}
            onChange={(html) => setListingHtml(html)}
            maxLength={500}
            helperText="Supports headings, bold/italic/underline, bulleted highlights, and virtual tour links."
          />
        </CardContent>
      </Card>

      {/* Stepper */}
      <Card>
        <CardHeader>
          <CardTitle>Stepper (Property Acquisition &amp; Closing Workflow)</CardTitle>
          <CardDescription>Click completed stages or step forward/backward.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Stepper
            activeStep={activeStep}
            onStepClick={setActiveStep}
            steps={[
              { id: 's1', title: 'Buyer Qualification', description: 'KYC & proof of funds' },
              { id: 's2', title: 'Offer & Counter', description: 'Term sheet execution' },
              { id: 's3', title: 'Escrow & Inspection', description: 'Title & appraisal' },
              { id: 's4', title: 'Deed & Handover', description: 'Settlement & keys' },
            ]}
          />
          <div className="flex items-center justify-between border-t border-ui-line pt-4">
            <Button
              size="sm"
              variant="outline"
              disabled={activeStep === 0}
              onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
            >
              Previous Stage
            </Button>
            <span className="font-mono text-xs font-medium text-ui-muted tabular-nums">
              Stage {activeStep + 1} of 4
            </span>
            <Button
              size="sm"
              variant="primary"
              disabled={activeStep === 3}
              onClick={() => setActiveStep((s) => Math.min(3, s + 1))}
            >
              Next Stage
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ApprovalPanel + StatusTimeline */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ApprovalPanel
          title="Buyer Offer & Commission Concession Approval"
          subtitle="Deal #OFFER-2026-219"
          status={approvalStatus}
          requesterName="Elena Rostova"
          requesterRole="Private Client Advisor • Austin Brokerage"
          submittedAt="Today, 10:15 AM"
          metadata={[
            { label: 'Property', value: 'The Courtyard Villa #14' },
            { label: 'Offer Price', value: '$1,165,000 (98% of Ask)' },
            { label: 'Earnest Deposit', value: '$116,500 (10% Wire)' },
            { label: 'Closing Window', value: '30 Days Cash' },
          ]}
          attachments={[
            {
              id: 'att-1',
              name: 'Signed-Purchase-Offer-219.pdf',
              size: 640_000,
              type: 'application/pdf',
              status: 'uploaded',
              url: '#offer',
            },
          ]}
          resolvedNote={approvalNote}
          onApprove={(note) => {
            setApprovalStatus('approved');
            setApprovalNote(note || 'Offer approved by Managing Broker — proceed to escrow.');
            toast.success('Offer Approved');
          }}
          onReject={(note) => {
            setApprovalStatus('rejected');
            setApprovalNote(note);
            toast.error('Offer Countered / Declined', note);
          }}
        />

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>StatusTimeline (Escrow Audit Log)</CardTitle>
              <CardDescription>Chronological audit trail of deal verification &amp; sign-off.</CardDescription>
            </div>
            {approvalStatus !== 'pending' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setApprovalStatus('pending');
                  setApprovalNote(undefined);
                }}
              >
                Reset Demo
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <StatusTimeline
              items={[
                {
                  id: 't1',
                  title: 'Formal Offer & Proof of Funds Uploaded',
                  description: 'Buyer submitted signed LOI with verified bank letter.',
                  timestamp: 'Dec 04, 09:15 AM',
                  actor: 'Liam Henderson',
                  status: 'completed',
                },
                {
                  id: 't2',
                  title: 'Preliminary Title & AML Check',
                  description: 'Compliance verified clean property title and buyer KYC.',
                  timestamp: 'Dec 04, 02:30 PM',
                  actor: 'Escrow Compliance Desk',
                  status: 'completed',
                },
                {
                  id: 't3',
                  title: 'Managing Broker Sign-Off',
                  description:
                    approvalStatus === 'pending'
                      ? 'Awaiting Managing Broker review.'
                      : approvalNote,
                  timestamp: approvalStatus === 'pending' ? 'In Review' : 'Just now',
                  status:
                    approvalStatus === 'approved'
                      ? 'completed'
                      : approvalStatus === 'rejected'
                        ? 'error'
                        : 'current',
                  badge: (
                    <Badge
                      size="sm"
                      variant={
                        approvalStatus === 'approved'
                          ? 'success'
                          : approvalStatus === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {approvalStatus}
                    </Badge>
                  ),
                },
                {
                  id: 't4',
                  title: 'Escrow Account Opened',
                  description: 'Wire instructions dispatched to buyer legal counsel.',
                  status: approvalStatus === 'approved' ? 'current' : 'upcoming',
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>

      {/* ChatWindow & NotificationCenter (inline panel) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChatWindow
          recipientName="Zara Siddiqui"
          recipientRole="Listing Partner"
          recipientStatus="online"
          messages={messages}
          onSendMessage={sendMessage}
          onAttachClick={() => toast.info('Document picker opened')}
        />

        <NotificationCenter
          mode="panel"
          notifications={notifications}
          onMarkAsRead={onMarkRead}
          onMarkAllAsRead={onMarkAllRead}
          onDismiss={onDismissNotification}
          onItemClick={(item) => toast.info(item.title, item.description)}
        />
      </div>

      {/* ImportExport */}
      <ImportExport
        entityName="Property Listings"
        columns={[
          { key: 'id', label: 'MLS ID' },
          { key: 'title', label: 'Property Title' },
          { key: 'city', label: 'Market' },
          { key: 'price', label: 'Price' },
        ]}
        data={[
          { id: 'PROP-42A', title: 'Skyline Glass Penthouse', city: 'New York, NY', price: '$2,450,000' },
          { id: 'PROP-219', title: 'The Courtyard Villa #14', city: 'Austin, TX', price: '$1,190,000' },
        ]}
        onImport={(rows) => {
          toast.success('MLS Import Complete', `Imported ${rows.length} property listing(s).`);
        }}
      />
    </div>
  );
}
