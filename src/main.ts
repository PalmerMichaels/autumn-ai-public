import "./styles.css";
import { accounts, mockIntegrations, signals, workspaceSetup } from "./data/seed";
import { createBlockedSourceEvent, createMockSyncEvents, createTaskAuditEvent } from "./domain/mockIntegrations";
import {
  buildSignalFeed,
  createTasksFromSignals,
  nextTaskStatus,
  scoreSignal,
  summarizeWorkspace,
  tasksForRole,
  updateTaskStatus
} from "./domain/signalEngine";
import type { BuyingSignal, IntegrationEvent, ProspectAccount, Role, ScoredSignal, SignalTask } from "./types";

const roles: Role[] = ["RevOps Admin", "Account Executive", "SDR", "Sales Engineer"];
const appRoot = document.querySelector<HTMLDivElement>("#app");

if (!appRoot) {
  throw new Error("App root not found");
}

const app = appRoot;

let selectedAccountId = accounts[0]?.id ?? "";
let activeRole: Role = "RevOps Admin";
let localSignals: BuyingSignal[] = [...signals];
let tasks: SignalTask[] = createTasksFromSignals(accounts, localSignals);
let auditEvents: IntegrationEvent[] = [
  ...createMockSyncEvents(mockIntegrations, tasks),
  ...tasks.filter((task) => task.status === "blocked").map(createBlockedSourceEvent)
];
let toast = "Workspace ready. All data and integrations are synthetic.";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function selectedAccount(): ProspectAccount {
  return accounts.find((account) => account.id === selectedAccountId) ?? accounts[0];
}

function formatTime(timestamp: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

function renderMetric(label: string, value: string, detail: string): string {
  return `
    <article class="metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(detail)}</small>
    </article>
  `;
}

function renderRoleSwitcher(): string {
  return `
    <div class="role-switcher" aria-label="Choose role view">
      ${roles
        .map(
          (role) => `
            <button class="role-button ${role === activeRole ? "is-active" : ""}" data-role="${escapeHtml(role)}" type="button">
              ${escapeHtml(role)}
            </button>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSetupPanel(): string {
  return `
    <section class="panel setup-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Onboarding</span>
          <h2>${escapeHtml(workspaceSetup.workspaceName)}</h2>
          <p>${escapeHtml(workspaceSetup.icpFocus)}</p>
        </div>
        <span class="status-chip status-ok">Mock workspace</span>
      </div>
      <div class="setup-grid">
        <div>
          <h3>Setup checklist</h3>
          <ol class="check-list">
            ${workspaceSetup.setupChecklist.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
          </ol>
        </div>
        <div>
          <h3>Routing rules</h3>
          <ul class="rule-list">
            ${workspaceSetup.routingRules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>
  `;
}

function renderAccountRail(): string {
  return accounts
    .map((account) => {
      const accountSignals = localSignals.filter((signal) => signal.accountId === account.id && signal.publicOnly);
      const topScore = Math.max(0, ...accountSignals.map((signal) => scoreSignal(signal, account).score));
      return `
        <button class="account-card ${account.id === selectedAccountId ? "is-active" : ""}" data-account-id="${escapeHtml(
        account.id
      )}" type="button">
          <span>${escapeHtml(account.segment)} / ${escapeHtml(account.region)}</span>
          <strong>${escapeHtml(account.name)}</strong>
          <small>${escapeHtml(account.industry)} / ${account.employeeCount} employees</small>
          <span class="score-meter"><span style="width: ${topScore}%"></span></span>
          <small>ICP ${account.icpScore} / Top signal ${topScore}</small>
        </button>
      `;
    })
    .join("");
}

function renderSignalCard(scored: ScoredSignal, compact = false): string {
  const { account, signal } = scored;
  const nextStatus = signal.status === "new" ? "triaged" : signal.status === "triaged" ? "routed" : signal.status;
  return `
    <article class="signal-card urgency-${scored.urgency}">
      <div class="signal-card__top">
        <span class="source-pill">${escapeHtml(signal.source)}</span>
        <span class="score-pill">${scored.score}</span>
      </div>
      <h3>${escapeHtml(signal.title)}</h3>
      <p>${escapeHtml(signal.summary)}</p>
      <div class="signal-meta">
        <span>${escapeHtml(account.name)}</span>
        <span>${formatTime(signal.observedAt)}</span>
        <span>${escapeHtml(scored.routedRole)}</span>
      </div>
      ${compact ? "" : `<ul>${scored.reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>`}
      <button class="text-button" data-signal-id="${escapeHtml(signal.id)}" type="button" ${signal.status === nextStatus ? "disabled" : ""}>
        Mark ${escapeHtml(nextStatus)}
      </button>
    </article>
  `;
}

function renderFeedPanel(account: ProspectAccount): string {
  const feed = buildSignalFeed(accounts, localSignals, { accountId: account.id, includeBlocked: activeRole === "RevOps Admin" });
  const visibleFeed = activeRole === "RevOps Admin" ? feed : feed.filter((item) => item.routedRole === activeRole);

  return `
    <section class="panel feed-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Live Signal Feed</span>
          <h2>${escapeHtml(account.name)}</h2>
          <p>${escapeHtml(account.activeInitiatives.join(" / "))}</p>
        </div>
        <span class="status-chip ${account.consent === "ok" ? "status-ok" : account.consent === "review" ? "status-warning" : "status-blocked"}">
          ${escapeHtml(account.consent)}
        </span>
      </div>
      <div class="tech-list">
        ${account.technologies.map((technology) => `<span>${escapeHtml(technology)}</span>`).join("")}
      </div>
      <div class="signal-list">
        ${visibleFeed.length > 0 ? visibleFeed.map((item) => renderSignalCard(item)).join("") : `<p class="empty-state">No visible signals for ${escapeHtml(activeRole)} on this account.</p>`}
      </div>
    </section>
  `;
}

function renderTaskPanel(): string {
  const visibleTasks = tasksForRole(tasks, activeRole);
  return `
    <section class="panel task-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Role-Aware Tasks</span>
          <h2>${escapeHtml(activeRole)} queue</h2>
        </div>
        <span class="status-chip status-ok">${visibleTasks.length} tasks</span>
      </div>
      <div class="task-list">
        ${visibleTasks
          .map((task) => {
            const nextStatus = nextTaskStatus(task);
            return `
              <article class="task-card risk-${task.risk}">
                <div>
                  <span class="source-pill">${escapeHtml(task.ownerRole)}</span>
                  <h3>${escapeHtml(task.title)}</h3>
                </div>
                <p>${escapeHtml(task.nextStep)}</p>
                <div class="task-meta">
                  <span>${escapeHtml(task.status)}</span>
                  <span>${task.dueInHours}h target</span>
                  <span>${escapeHtml(task.risk)} risk</span>
                </div>
                <button class="primary-button" data-task-id="${escapeHtml(task.id)}" type="button" ${!nextStatus ? "disabled" : ""}>
                  ${nextStatus ? `Move to ${escapeHtml(nextStatus)}` : "Complete"}
                </button>
              </article>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderGlobalFeed(): string {
  const feed = buildSignalFeed(accounts, localSignals, { role: activeRole, includeBlocked: activeRole === "RevOps Admin" }).slice(0, 4);
  return `
    <section class="panel global-feed">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Priority Radar</span>
          <h2>Top routed signals</h2>
        </div>
      </div>
      <div class="compact-feed">
        ${feed.map((item) => renderSignalCard(item, true)).join("")}
      </div>
    </section>
  `;
}

function renderIntegrations(): string {
  return `
    <section class="panel integrations-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Mock Integrations</span>
          <h2>Public-source monitors</h2>
        </div>
        <button class="secondary-button" id="mock-sync" type="button">Replay mock sync</button>
      </div>
      <div class="integration-grid">
        ${mockIntegrations
          .map(
            (integration) => `
              <article class="integration-card">
                <span class="status-chip ${integration.status === "mock-connected" ? "status-ok" : "status-warning"}">${escapeHtml(
                  integration.status
                )}</span>
                <h3>${escapeHtml(integration.name)}</h3>
                <p>${escapeHtml(integration.category)}</p>
                <ul>${integration.scopes.map((scope) => `<li>${escapeHtml(scope)}</li>`).join("")}</ul>
                <small>Last local sync ${formatTime(integration.lastSyncAt)}</small>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderAuditLog(): string {
  return `
    <section class="panel audit-panel">
      <div class="panel-heading">
        <div>
          <span class="eyebrow">Audit Trail</span>
          <h2>Local demo events</h2>
        </div>
      </div>
      <div class="audit-list">
        ${auditEvents
          .slice()
          .reverse()
          .map(
            (event) => `
              <article class="audit-item event-${event.status}">
                <div>
                  <span class="source-pill">${escapeHtml(event.integration)}</span>
                  <h3>${escapeHtml(event.action)}</h3>
                </div>
                <time datetime="${escapeHtml(event.timestamp)}">${formatTime(event.timestamp)}</time>
                <p>${escapeHtml(event.details)}</p>
              </article>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function render(): void {
  const account = selectedAccount();
  const summary = summarizeWorkspace(accounts, localSignals, tasks, mockIntegrations);

  app.innerHTML = `
    <main class="shell">
      <header class="hero">
        <div class="hero-copy">
          <span class="eyebrow">Clean-room public implementation</span>
          <h1>Real-time GTM signal intelligence for synthetic prospects</h1>
          <p>
            Monitor public posts, commits, blogs, jobs, and announcements, then route buying intent
            into accountable GTM queues without touching live systems or private prospect data.
          </p>
          ${renderRoleSwitcher()}
        </div>
        <aside class="disclaimer-card">
          <strong>Clean-room and non-regulated demo</strong>
          <p>
            Original demo software with synthetic data and local mocked integrations only. It does not
            scrape, enrich, contact, or sync with real prospects, CRMs, social networks, code hosts,
            email tools, or private datasets.
          </p>
        </aside>
      </header>

      <section class="toast" aria-live="polite">${escapeHtml(toast)}</section>

      <section class="metric-grid" aria-label="Workspace metrics">
        ${renderMetric("Accounts", String(summary.accountCount), "synthetic ICP targets")}
        ${renderMetric("Public signals", String(summary.signalCount), "mock source events")}
        ${renderMetric("Hot signals", String(summary.hotSignalCount), "human review needed")}
        ${renderMetric("Blocked", String(summary.blockedSignalCount), "guardrail holds")}
        ${renderMetric("Active tasks", String(summary.activeTaskCount), "role-aware queue")}
        ${renderMetric("Integrations", String(summary.mockIntegrationCount), "local mocks only")}
      </section>

      ${renderSetupPanel()}

      <section class="workspace-grid">
        <aside class="panel account-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">Workspace</span>
              <h2>Target accounts</h2>
            </div>
          </div>
          <div class="account-list">${renderAccountRail()}</div>
        </aside>
        ${renderFeedPanel(account)}
      </section>

      <section class="operations-grid">
        ${renderGlobalFeed()}
        ${renderTaskPanel()}
      </section>

      ${renderIntegrations()}
      ${renderAuditLog()}
    </main>
  `;

  wireEvents();
}

function wireEvents(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-role]").forEach((button) => {
    button.addEventListener("click", () => {
      activeRole = button.dataset.role as Role;
      toast = `Viewing role-aware workflow as ${activeRole}.`;
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-account-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedAccountId = button.dataset.accountId ?? selectedAccountId;
      toast = `Selected ${selectedAccount().name}.`;
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-signal-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const signalId = button.dataset.signalId;
      localSignals = localSignals.map((signal) => {
        if (signal.id !== signalId) return signal;
        const nextStatus = signal.status === "new" ? "triaged" : signal.status === "triaged" ? "routed" : signal.status;
        return { ...signal, status: nextStatus };
      });
      tasks = createTasksFromSignals(accounts, localSignals);
      toast = "Signal status updated in local demo state.";
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-task-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const taskId = button.dataset.taskId;
      const task = tasks.find((candidate) => candidate.id === taskId);
      const status = task ? nextTaskStatus(task) : undefined;
      if (!task || !status) return;

      try {
        const updated = updateTaskStatus(task, status, activeRole);
        tasks = tasks.map((candidate) => (candidate.id === task.id ? updated : candidate));
        auditEvents = [...auditEvents, createTaskAuditEvent(updated, activeRole, "Updated task status")];
        toast = `${activeRole} moved a task to ${status}.`;
      } catch (error) {
        toast = error instanceof Error ? error.message : "Task update blocked by role policy.";
      }
      render();
    });
  });

  document.querySelector<HTMLButtonElement>("#mock-sync")?.addEventListener("click", () => {
    auditEvents = [...auditEvents, ...createMockSyncEvents(mockIntegrations, tasks)];
    toast = "Mock sync replayed locally. No external integrations were called.";
    render();
  });
}

render();
