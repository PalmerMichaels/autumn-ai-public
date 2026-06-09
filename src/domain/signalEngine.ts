import type {
  BuyingSignal,
  MockIntegration,
  ProspectAccount,
  Role,
  ScoredSignal,
  SignalStatus,
  SignalTask,
  SourceType,
  TaskRisk,
  TaskStatus,
  WorkspaceSummary
} from "../types";

const REFERENCE_TIME = Date.parse("2026-06-09T12:00:00.000Z");

const INTENT_WEIGHTS = {
  Budget: 13,
  Hiring: 8,
  Migration: 11,
  Expansion: 12,
  Pain: 10,
  Compliance: 5,
  Competitor: 7
} as const;

const SOURCE_WEIGHTS: Record<SourceType, number> = {
  Announcement: 10,
  Commit: 9,
  Blog: 7,
  Hiring: 6,
  Post: 5,
  "Private Request": -60
};

const STATUS_FLOW: Record<TaskStatus, TaskStatus[]> = {
  queued: ["investigating", "blocked"],
  investigating: ["ready-for-review", "blocked"],
  "ready-for-review": ["approved", "blocked"],
  approved: ["done"],
  done: [],
  blocked: ["queued"]
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function hoursSince(observedAt: string): number {
  return Math.max(0, (REFERENCE_TIME - Date.parse(observedAt)) / 36e5);
}

function recencyBonus(signal: BuyingSignal): number {
  const ageHours = hoursSince(signal.observedAt);
  if (ageHours <= 4) return 16;
  if (ageHours <= 12) return 11;
  if (ageHours <= 36) return 6;
  return 2;
}

function consentPenalty(account: ProspectAccount): number {
  if (account.consent === "suppressed") return 42;
  if (account.consent === "review") return 8;
  return 0;
}

function consentReason(account: ProspectAccount): string | undefined {
  if (account.consent === "suppressed") return "suppressed consent posture blocks outreach";
  if (account.consent === "review") return "consent posture requires RevOps review";
  return undefined;
}

export function routeSignal(signal: BuyingSignal, account: ProspectAccount): Role {
  if (!signal.publicOnly || account.consent === "suppressed" || signal.intents.includes("Compliance")) {
    return "RevOps Admin";
  }

  if (signal.source === "Commit" || signal.intents.includes("Migration")) {
    return "Sales Engineer";
  }

  if (signal.intents.includes("Budget") || signal.intents.includes("Expansion")) {
    return "Account Executive";
  }

  return "SDR";
}

export function scoreSignal(signal: BuyingSignal, account: ProspectAccount): ScoredSignal {
  const intentScore = signal.intents.reduce((total, intent) => total + INTENT_WEIGHTS[intent], 0);
  const sourceScore = SOURCE_WEIGHTS[signal.source];
  const baseScore = account.icpScore * 0.36 + signal.confidence * 27 + signal.velocity * 3.1;
  let score = baseScore + intentScore + sourceScore + recencyBonus(signal) - consentPenalty(account);
  const reasons = [
    `${account.icpScore}/100 ICP fit`,
    `${Math.round(signal.confidence * 100)}% source confidence`,
    `${signal.velocity}/10 signal velocity`,
    `${signal.intents.join(" + ")} intent`
  ];

  const consent = consentReason(account);
  if (consent) reasons.push(consent);

  if (!signal.publicOnly) {
    score = Math.min(score, 18);
    reasons.push("non-public source blocked from scoring");
  }

  const rounded = Math.round(clamp(score, 0, 100));
  const urgency = !signal.publicOnly || account.consent === "suppressed" ? "blocked" : rounded >= 84 ? "hot" : rounded >= 68 ? "warm" : "watch";

  return {
    signal,
    account,
    score: rounded,
    urgency,
    reasons,
    routedRole: routeSignal(signal, account)
  };
}

export interface FeedOptions {
  accountId?: string;
  role?: Role;
  status?: SignalStatus;
  includeBlocked?: boolean;
}

export function buildSignalFeed(
  accounts: ProspectAccount[],
  signals: BuyingSignal[],
  options: FeedOptions = {}
): ScoredSignal[] {
  const scored = signals
    .map((signal) => {
      const account = accounts.find((candidate) => candidate.id === signal.accountId);
      return account ? scoreSignal(signal, account) : undefined;
    })
    .filter((item): item is ScoredSignal => Boolean(item));

  return scored
    .filter((item) => options.includeBlocked || (item.signal.publicOnly && item.account.consent !== "suppressed"))
    .filter((item) => !options.accountId || item.account.id === options.accountId)
    .filter((item) => !options.status || item.signal.status === options.status)
    .filter((item) => !options.role || options.role === "RevOps Admin" || item.routedRole === options.role)
    .sort((a, b) => b.score - a.score || Date.parse(b.signal.observedAt) - Date.parse(a.signal.observedAt));
}

function taskStatusFor(scored: ScoredSignal): TaskStatus {
  if (scored.urgency === "blocked") return "blocked";
  if (scored.score >= 84) return "ready-for-review";
  if (scored.signal.status === "new") return "queued";
  return "investigating";
}

function riskFor(scored: ScoredSignal): TaskRisk {
  if (scored.urgency === "blocked" || scored.account.consent === "review") return "high";
  if (scored.score >= 84) return "medium";
  return "low";
}

function nextStepFor(scored: ScoredSignal): string {
  if (!scored.signal.publicOnly) return "Reject the non-public source request and document the clean-room boundary.";
  if (scored.account.consent === "suppressed") return "Keep account suppressed and avoid outreach in the demo workflow.";
  if (scored.routedRole === "Sales Engineer") return "Prepare a technical proof note using synthetic account context only.";
  if (scored.routedRole === "Account Executive") return "Review account timing and approve or defer human outreach.";
  if (scored.routedRole === "SDR") return "Qualify the public signal and attach a concise research note.";
  return "Review routing, consent posture, and data-source eligibility.";
}

export function createTasksFromSignals(accounts: ProspectAccount[], signals: BuyingSignal[]): SignalTask[] {
  return signals
    .map((signal) => {
      const account = accounts.find((candidate) => candidate.id === signal.accountId);
      return account ? scoreSignal(signal, account) : undefined;
    })
    .filter((item): item is ScoredSignal => Boolean(item))
    .map((scored) => ({
      id: `task-${scored.signal.id}`,
      accountId: scored.account.id,
      signalId: scored.signal.id,
      title: `${scored.account.name}: ${scored.signal.title}`,
      ownerRole: scored.routedRole,
      status: taskStatusFor(scored),
      risk: riskFor(scored),
      dueInHours: scored.urgency === "hot" ? 4 : scored.urgency === "warm" ? 12 : 36,
      nextStep: nextStepFor(scored)
    }));
}

export function tasksForRole(tasks: SignalTask[], role: Role): SignalTask[] {
  if (role === "RevOps Admin") return [...tasks];

  return tasks.filter((task) => task.ownerRole === role || (role === "Account Executive" && task.status === "ready-for-review"));
}

function canManageTask(task: SignalTask, role: Role): boolean {
  return role === "RevOps Admin" || task.ownerRole === role || (role === "Account Executive" && task.status === "ready-for-review");
}

export function updateTaskStatus(task: SignalTask, nextStatus: TaskStatus, role: Role): SignalTask {
  if (!canManageTask(task, role)) {
    throw new Error(`${role} cannot manage this task`);
  }

  if (nextStatus === "approved" && role !== "Account Executive" && role !== "RevOps Admin") {
    throw new Error("Only Account Executive or RevOps Admin roles can approve outreach tasks");
  }

  if (task.status === "blocked" && role !== "RevOps Admin") {
    throw new Error("Only RevOps Admin can reopen blocked tasks");
  }

  if (task.status !== nextStatus && !STATUS_FLOW[task.status].includes(nextStatus)) {
    throw new Error(`Cannot move task from ${task.status} to ${nextStatus}`);
  }

  return { ...task, status: nextStatus };
}

export function nextTaskStatus(task: SignalTask): TaskStatus | undefined {
  return STATUS_FLOW[task.status][0];
}

export function summarizeWorkspace(
  accounts: ProspectAccount[],
  signals: BuyingSignal[],
  tasks: SignalTask[],
  integrations: MockIntegration[]
): WorkspaceSummary {
  const allSignals = buildSignalFeed(accounts, signals, { includeBlocked: true });
  return {
    accountCount: accounts.length,
    signalCount: signals.filter((signal) => signal.publicOnly).length,
    hotSignalCount: allSignals.filter((item) => item.urgency === "hot").length,
    blockedSignalCount: allSignals.filter((item) => item.urgency === "blocked").length,
    activeTaskCount: tasks.filter((task) => task.status !== "done" && task.status !== "blocked").length,
    mockIntegrationCount: integrations.length
  };
}
