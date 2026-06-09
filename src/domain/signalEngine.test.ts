import { describe, expect, it } from "vitest";
import { accounts, mockIntegrations, signals } from "../data/seed";
import {
  buildSignalFeed,
  createTasksFromSignals,
  routeSignal,
  scoreSignal,
  summarizeWorkspace,
  tasksForRole,
  updateTaskStatus
} from "./signalEngine";

function account(id: string) {
  const found = accounts.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Missing account ${id}`);
  return found;
}

function signal(id: string) {
  const found = signals.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Missing signal ${id}`);
  return found;
}

describe("signal intelligence engine", () => {
  it("scores recent high-confidence public expansion signals as hot", () => {
    const scored = scoreSignal(signal("sig-001"), account("heliogrid-robotics"));

    expect(scored.score).toBeGreaterThanOrEqual(84);
    expect(scored.urgency).toBe("hot");
    expect(scored.routedRole).toBe("Account Executive");
    expect(scored.reasons.join(" ")).toContain("ICP fit");
  });

  it("excludes non-public and suppressed signals from the default feed", () => {
    const feed = buildSignalFeed(accounts, signals);

    expect(feed.map((item) => item.signal.id)).not.toContain("sig-008");
    expect(feed.map((item) => item.signal.id)).not.toContain("sig-007");
    expect(feed[0].score).toBeGreaterThanOrEqual(feed.at(-1)?.score ?? 0);
  });

  it("keeps blocked source requests visible only when guardrail review is requested", () => {
    const guardrailFeed = buildSignalFeed(accounts, signals, { includeBlocked: true });
    const blocked = guardrailFeed.find((item) => item.signal.id === "sig-008");

    expect(blocked?.urgency).toBe("blocked");
    expect(blocked?.routedRole).toBe("RevOps Admin");
    expect(blocked?.reasons).toContain("non-public source blocked from scoring");
  });

  it("routes technical migration signals to sales engineers", () => {
    expect(routeSignal(signal("sig-004"), account("copperlane-cloud"))).toBe("Sales Engineer");
  });

  it("returns task queues scoped to the active role", () => {
    const tasks = createTasksFromSignals(accounts, signals);
    const seTasks = tasksForRole(tasks, "Sales Engineer");
    const sdrTasks = tasksForRole(tasks, "SDR");

    expect(seTasks.every((task) => task.ownerRole === "Sales Engineer")).toBe(true);
    expect(sdrTasks.every((task) => task.ownerRole === "SDR")).toBe(true);
  });

  it("allows account executives to approve review-ready tasks but blocks SDR approval", () => {
    const tasks = createTasksFromSignals(accounts, signals);
    const reviewTask = tasks.find((task) => task.status === "ready-for-review");

    expect(reviewTask).toBeDefined();
    expect(() => updateTaskStatus(reviewTask!, "approved", "SDR")).toThrow(/cannot manage|Account Executive/);
    expect(updateTaskStatus(reviewTask!, "approved", "Account Executive").status).toBe("approved");
  });

  it("summarizes workspace metrics with synthetic and mock-only counts", () => {
    const tasks = createTasksFromSignals(accounts, signals);
    const summary = summarizeWorkspace(accounts, signals, tasks, mockIntegrations);

    expect(summary.accountCount).toBe(5);
    expect(summary.signalCount).toBe(7);
    expect(summary.blockedSignalCount).toBeGreaterThanOrEqual(1);
    expect(summary.mockIntegrationCount).toBe(mockIntegrations.length);
  });
});
