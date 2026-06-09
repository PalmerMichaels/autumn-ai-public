export type Role = "RevOps Admin" | "Account Executive" | "SDR" | "Sales Engineer";

export type SourceType = "Post" | "Commit" | "Blog" | "Announcement" | "Hiring" | "Private Request";

export type Intent = "Budget" | "Hiring" | "Migration" | "Expansion" | "Pain" | "Compliance" | "Competitor";

export type SignalStatus = "new" | "triaged" | "routed" | "dismissed";

export type ConsentPosture = "ok" | "review" | "suppressed";

export type TaskStatus = "queued" | "investigating" | "ready-for-review" | "approved" | "done" | "blocked";

export type TaskRisk = "low" | "medium" | "high";

export type IntegrationStatus = "mock-connected" | "mock-paused" | "needs-review";

export interface WorkspaceSetup {
  workspaceName: string;
  icpFocus: string;
  setupChecklist: string[];
  teamRoles: Role[];
  routingRules: string[];
}

export interface ProspectAccount {
  id: string;
  name: string;
  segment: string;
  industry: string;
  region: string;
  employeeCount: number;
  growthStage: string;
  icpScore: number;
  owner: string;
  ownerRole: Role;
  technologies: string[];
  activeInitiatives: string[];
  consent: ConsentPosture;
}

export interface BuyingSignal {
  id: string;
  accountId: string;
  source: SourceType;
  title: string;
  summary: string;
  observedAt: string;
  intents: Intent[];
  velocity: number;
  confidence: number;
  status: SignalStatus;
  publicOnly: boolean;
}

export interface ScoredSignal {
  signal: BuyingSignal;
  account: ProspectAccount;
  score: number;
  urgency: "hot" | "warm" | "watch" | "blocked";
  reasons: string[];
  routedRole: Role;
}

export interface SignalTask {
  id: string;
  accountId: string;
  signalId: string;
  title: string;
  ownerRole: Role;
  status: TaskStatus;
  risk: TaskRisk;
  dueInHours: number;
  nextStep: string;
}

export interface MockIntegration {
  id: string;
  name: string;
  category: string;
  status: IntegrationStatus;
  scopes: string[];
  lastSyncAt: string;
}

export interface IntegrationEvent {
  id: string;
  integration: string;
  action: string;
  details: string;
  timestamp: string;
  status: "ok" | "warning" | "blocked";
}

export interface WorkspaceSummary {
  accountCount: number;
  signalCount: number;
  hotSignalCount: number;
  blockedSignalCount: number;
  activeTaskCount: number;
  mockIntegrationCount: number;
}
