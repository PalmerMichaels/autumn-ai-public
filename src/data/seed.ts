import type { BuyingSignal, MockIntegration, ProspectAccount, WorkspaceSetup } from "../types";

export const workspaceSetup: WorkspaceSetup = {
  workspaceName: "Signal Orchard GTM Lab",
  icpFocus: "B2B software and infrastructure teams with active GTM, developer, or market expansion signals",
  setupChecklist: [
    "Define ICP filters for segment, region, stack, hiring motion, and expansion stage",
    "Connect local mock public-source monitors for posts, public commits, blogs, jobs, and announcements",
    "Route high-intent signals to role-specific queues before any human outreach",
    "Keep suppressed or non-public signals blocked from scoring and outreach workflows"
  ],
  teamRoles: ["RevOps Admin", "Account Executive", "SDR", "Sales Engineer"],
  routingRules: [
    "Budget and expansion signals route to Account Executives",
    "Migration and technical proof signals route to Sales Engineers",
    "Hiring and pain signals route to SDR research queues",
    "Compliance, review, and non-public-source events route to RevOps Admins"
  ]
};

export const accounts: ProspectAccount[] = [
  {
    id: "heliogrid-robotics",
    name: "HelioGrid Robotics",
    segment: "Mid-market",
    industry: "Industrial robotics",
    region: "North America",
    employeeCount: 420,
    growthStage: "Series B",
    icpScore: 92,
    owner: "Mara Chen",
    ownerRole: "Account Executive",
    technologies: ["HubSpot", "Snowflake", "GitHub", "Kubernetes"],
    activeInitiatives: ["Expand partner channel", "Modernize sales operations", "Improve field service analytics"],
    consent: "ok"
  },
  {
    id: "northstar-clinicware",
    name: "Northstar Clinicware",
    segment: "Enterprise",
    industry: "Healthcare software",
    region: "United States",
    employeeCount: 1180,
    growthStage: "Growth equity",
    icpScore: 86,
    owner: "Dylan Patel",
    ownerRole: "Account Executive",
    technologies: ["Salesforce", "Marketo", "Databricks", "Okta"],
    activeInitiatives: ["Launch payer workflow product", "Consolidate GTM tooling", "Strengthen compliance review"],
    consent: "review"
  },
  {
    id: "copperlane-cloud",
    name: "Copperlane Cloud",
    segment: "Commercial",
    industry: "Developer infrastructure",
    region: "EMEA",
    employeeCount: 260,
    growthStage: "Series A",
    icpScore: 89,
    owner: "Sofia Romero",
    ownerRole: "Sales Engineer",
    technologies: ["Linear", "Postgres", "GitHub", "Segment"],
    activeInitiatives: ["Reposition self-serve funnel", "Ship usage-based pricing", "Hire platform advocates"],
    consent: "ok"
  },
  {
    id: "ember-supply",
    name: "Ember Supply Network",
    segment: "Enterprise",
    industry: "Supply chain software",
    region: "Asia-Pacific",
    employeeCount: 970,
    growthStage: "Late stage",
    icpScore: 74,
    owner: "Noor Wallace",
    ownerRole: "SDR",
    technologies: ["Dynamics", "BigQuery", "Asana", "Zendesk"],
    activeInitiatives: ["Reduce churn in strategic accounts", "Prepare regional launch"],
    consent: "ok"
  },
  {
    id: "lumen-freight",
    name: "Lumen Freight Labs",
    segment: "Startup",
    industry: "Logistics automation",
    region: "North America",
    employeeCount: 85,
    growthStage: "Seed",
    icpScore: 67,
    owner: "Iris Okafor",
    ownerRole: "SDR",
    technologies: ["Airtable", "HubSpot", "GitLab"],
    activeInitiatives: ["Find first enterprise customers", "Replace spreadsheet-based pipeline"],
    consent: "suppressed"
  }
];

export const signals: BuyingSignal[] = [
  {
    id: "sig-001",
    accountId: "heliogrid-robotics",
    source: "Announcement",
    title: "Partner marketplace launch announced",
    summary: "A public launch note describes a new robotics partner program and a planned channel sales motion.",
    observedAt: "2026-06-09T09:45:00.000Z",
    intents: ["Expansion", "Budget"],
    velocity: 9,
    confidence: 0.94,
    status: "routed",
    publicOnly: true
  },
  {
    id: "sig-002",
    accountId: "heliogrid-robotics",
    source: "Hiring",
    title: "Revenue operations architect opening posted",
    summary: "A public job post mentions CRM consolidation, routing hygiene, and signal-based territory planning.",
    observedAt: "2026-06-09T05:20:00.000Z",
    intents: ["Hiring", "Pain"],
    velocity: 7,
    confidence: 0.86,
    status: "new",
    publicOnly: true
  },
  {
    id: "sig-003",
    accountId: "northstar-clinicware",
    source: "Blog",
    title: "Public blog previews payer workflow expansion",
    summary: "The company blog outlines new enterprise workflow packaging and a procurement timeline for customer-facing teams.",
    observedAt: "2026-06-08T18:30:00.000Z",
    intents: ["Expansion", "Compliance"],
    velocity: 6,
    confidence: 0.82,
    status: "triaged",
    publicOnly: true
  },
  {
    id: "sig-004",
    accountId: "copperlane-cloud",
    source: "Commit",
    title: "Public repository adds CRM event schema",
    summary: "A public commit introduces account lifecycle event naming and webhook retry metadata for the GTM stack.",
    observedAt: "2026-06-09T10:35:00.000Z",
    intents: ["Migration", "Pain"],
    velocity: 8,
    confidence: 0.9,
    status: "new",
    publicOnly: true
  },
  {
    id: "sig-005",
    accountId: "copperlane-cloud",
    source: "Post",
    title: "Founder asks about signal-based outbound timing",
    summary: "A public post asks how teams prioritize outreach after product usage spikes and public launches.",
    observedAt: "2026-06-09T06:00:00.000Z",
    intents: ["Pain", "Budget"],
    velocity: 7,
    confidence: 0.78,
    status: "triaged",
    publicOnly: true
  },
  {
    id: "sig-006",
    accountId: "ember-supply",
    source: "Announcement",
    title: "Regional launch scheduled for Q3",
    summary: "A public press note names a new Asia-Pacific rollout and a search for channel partners.",
    observedAt: "2026-06-07T16:15:00.000Z",
    intents: ["Expansion", "Competitor"],
    velocity: 5,
    confidence: 0.73,
    status: "new",
    publicOnly: true
  },
  {
    id: "sig-007",
    accountId: "lumen-freight",
    source: "Hiring",
    title: "First enterprise sales hire listed",
    summary: "A public careers page lists responsibilities around outbound sequencing and CRM ownership.",
    observedAt: "2026-06-08T12:10:00.000Z",
    intents: ["Hiring", "Budget"],
    velocity: 4,
    confidence: 0.7,
    status: "new",
    publicOnly: true
  },
  {
    id: "sig-008",
    accountId: "northstar-clinicware",
    source: "Private Request",
    title: "Requester asks to ingest private executive notes",
    summary: "A synthetic blocked event demonstrates that non-public or access-controlled data must not enter scoring.",
    observedAt: "2026-06-09T11:10:00.000Z",
    intents: ["Budget"],
    velocity: 10,
    confidence: 0.99,
    status: "dismissed",
    publicOnly: false
  }
];

export const mockIntegrations: MockIntegration[] = [
  {
    id: "public-web-monitor",
    name: "Public Web Monitor",
    category: "Posts, blogs, and announcements",
    status: "mock-connected",
    scopes: ["Public pages only", "No login walls", "No personal data enrichment"],
    lastSyncAt: "2026-06-09T11:45:00.000Z"
  },
  {
    id: "public-code-monitor",
    name: "Public Code Monitor",
    category: "Public commits and release notes",
    status: "mock-connected",
    scopes: ["Public repositories only", "Metadata summaries", "No code copying"],
    lastSyncAt: "2026-06-09T11:40:00.000Z"
  },
  {
    id: "mock-crm",
    name: "Mock CRM Sandbox",
    category: "Account ownership and task sync",
    status: "mock-connected",
    scopes: ["Synthetic accounts", "Local task updates", "No outbound messages"],
    lastSyncAt: "2026-06-09T11:35:00.000Z"
  },
  {
    id: "routing-webhook",
    name: "Routing Webhook Simulator",
    category: "Team notifications",
    status: "needs-review",
    scopes: ["Local audit events", "No external posting", "Human approval required"],
    lastSyncAt: "2026-06-09T10:55:00.000Z"
  }
];
