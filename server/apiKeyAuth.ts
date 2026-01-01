import { TRPCError } from "@trpc/server";

/**
 * Valid API keys for asset sites to submit leads
 * In production, these should be stored in environment variables or a secure key management system
 */
const VALID_API_KEYS = new Set([
  process.env.WAUKESHA_API_KEY || "waukesha-secret-key-2026",
  process.env.POWERPRO_API_KEY || "powerpro-secret-key-2026",
  process.env.MASTER_CRM_API_KEY || "master-crm-api-key-2026",
]);

/**
 * Validate API key from request headers
 * Expected header: x-api-key: <api-key>
 */
export function validateApiKey(apiKey: string | undefined): boolean {
  if (!apiKey) {
    return false;
  }
  return VALID_API_KEYS.has(apiKey);
}

/**
 * Middleware to check API key authentication
 */
export function requireApiKey(apiKey: string | undefined) {
  if (!validateApiKey(apiKey)) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Invalid or missing API key",
    });
  }
}
