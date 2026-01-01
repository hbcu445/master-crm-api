import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(apiKey?: string): TrpcContext {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {
        ...(apiKey ? { "x-api-key": apiKey } : {}),
      },
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("crm.submitLead", () => {
  it("should successfully submit a lead with valid API key and data", async () => {
    const ctx = createMockContext("waukesha-secret-key-2026");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.crm.submitLead({
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "+1-555-0123",
      message: "Interested in generator equipment",
      equipmentInterest: "Waukesha VHP L7044GSI",
      source: "waukesha",
    });

    expect(result).toEqual({
      success: true,
      message: "Lead submitted successfully",
    });
  });

  it("should reject submission without API key", async () => {
    const ctx = createMockContext(); // No API key
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.crm.submitLead({
        name: "John Doe",
        email: "john.doe@example.com",
        source: "waukesha",
      })
    ).rejects.toThrow("Invalid or missing API key");
  });

  it("should reject submission with invalid API key", async () => {
    const ctx = createMockContext("invalid-key-12345");
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.crm.submitLead({
        name: "John Doe",
        email: "john.doe@example.com",
        source: "waukesha",
      })
    ).rejects.toThrow("Invalid or missing API key");
  });

  it("should reject submission without required name field", async () => {
    const ctx = createMockContext("waukesha-secret-key-2026");
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.crm.submitLead({
        name: "",
        email: "john.doe@example.com",
        source: "waukesha",
      })
    ).rejects.toThrow("Name is required");
  });

  it("should reject submission without required email field", async () => {
    const ctx = createMockContext("waukesha-secret-key-2026");
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.crm.submitLead({
        name: "John Doe",
        email: "",
        source: "waukesha",
      })
    ).rejects.toThrow();
  });

  it("should reject submission with invalid email format", async () => {
    const ctx = createMockContext("waukesha-secret-key-2026");
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.crm.submitLead({
        name: "John Doe",
        email: "not-an-email",
        source: "waukesha",
      })
    ).rejects.toThrow("Valid email is required");
  });

  it("should reject submission without required source field", async () => {
    const ctx = createMockContext("waukesha-secret-key-2026");
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.crm.submitLead({
        name: "John Doe",
        email: "john.doe@example.com",
        source: "",
      })
    ).rejects.toThrow("Source is required");
  });

  it("should accept submission with only required fields", async () => {
    const ctx = createMockContext("powerpro-secret-key-2026");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.crm.submitLead({
      name: "Jane Smith",
      email: "jane.smith@example.com",
      source: "powerpro",
    });

    expect(result).toEqual({
      success: true,
      message: "Lead submitted successfully",
    });
  });

  it("should accept submission with metadata", async () => {
    const ctx = createMockContext("master-crm-api-key-2026");
    const caller = appRouter.createCaller(ctx);

    const metadata = JSON.stringify({
      referrer: "google",
      campaign: "summer-2026",
      userAgent: "Mozilla/5.0",
    });

    const result = await caller.crm.submitLead({
      name: "Bob Johnson",
      email: "bob.johnson@example.com",
      source: "powerpro",
      metadata,
    });

    expect(result).toEqual({
      success: true,
      message: "Lead submitted successfully",
    });
  });
});
