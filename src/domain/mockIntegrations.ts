import type { IntegrationEvent, MockIntegration, Role, SignalTask } from "../types";

export function createMockSyncEvents(integrations: MockIntegration[], tasks: SignalTask[]): IntegrationEvent[] {
  return integrations.map((integration, index) => {
    const warning = integration.status !== "mock-connected";
    return {
      id: `evt-sync-${integration.id}`,
      integration: integration.name,
      action: warning ? "Review mock connection" : "Local mock sync",
      details: warning
        ? `${integration.name} is intentionally local-only and needs review before route simulation.`
        : `${integration.name} replayed ${Math.max(1, tasks.length - index)} synthetic task records without external API calls.`,
      timestamp: new Date(Date.parse("2026-06-09T12:00:00.000Z") - index * 9 * 60 * 1000).toISOString(),
      status: warning ? "warning" : "ok"
    };
  });
}

export function createTaskAuditEvent(task: SignalTask, role: Role, action: string): IntegrationEvent {
  return {
    id: `evt-${task.id}-${Date.now()}`,
    integration: "Mock CRM Sandbox",
    action,
    details: `${role} changed ${task.title} to ${task.status}. This is local demo state only.`,
    timestamp: new Date().toISOString(),
    status: task.status === "blocked" ? "blocked" : "ok"
  };
}

export function createBlockedSourceEvent(task: SignalTask): IntegrationEvent {
  return {
    id: `evt-blocked-${task.id}`,
    integration: "Clean-Room Guardrail",
    action: "Blocked non-public data request",
    details: `${task.title} stays out of scoring because the source is not public-demo eligible.`,
    timestamp: "2026-06-09T11:58:00.000Z",
    status: "blocked"
  };
}
