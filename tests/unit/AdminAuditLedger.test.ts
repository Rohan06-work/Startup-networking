import { describe, expect, it } from "vitest";
import { getAuditLogRowKey } from "@/components/dashboard/admin/AdminAuditLedger";

describe("AdminAuditLedger", () => {
  it("creates unique row keys even when audit IDs repeat", () => {
    const log = {
      id: "audit-1",
      created_at: "2026-06-24T12:00:00.000Z",
      action: "system_task_execution",
    };

    expect(getAuditLogRowKey(log, 0)).not.toBe(getAuditLogRowKey(log, 1));
  });

  it("falls back safely for incomplete audit rows", () => {
    expect(getAuditLogRowKey({ id: "", created_at: "", action: "" }, 0)).toBe(
      "missing-id:missing-created-at:unknown-action:0",
    );
  });
});
