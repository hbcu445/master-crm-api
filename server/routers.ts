import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { requireApiKey } from "./apiKeyAuth";
import { createLead, getAllLeads, getLeadsBySource } from "./db";

// Validation schema for lead submission
const leadSubmissionSchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  email: z.string().email("Valid email is required").max(320),
  phone: z.string().max(50).optional(),
  message: z.string().optional(),
  equipmentInterest: z.string().optional(),
  source: z.string().min(1, "Source is required").max(100),
  metadata: z.string().optional(), // JSON string for additional data
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // CRM Lead Collection API
  crm: router({
    /**
     * Submit a new lead to the centralized CRM
     * Requires API key authentication via x-api-key header
     */
    submitLead: publicProcedure
      .input(leadSubmissionSchema)
      .mutation(async ({ input, ctx }) => {
        // Extract API key from request headers
        const apiKey = ctx.req.headers["x-api-key"] as string | undefined;
        
        // Validate API key
        requireApiKey(apiKey);

        try {
          // Log the incoming lead submission
          console.log(`[CRM] New lead submission from ${input.source}:`, {
            name: input.name,
            email: input.email,
            source: input.source,
          });

          // Create lead in database
          await createLead({
            name: input.name,
            email: input.email,
            phone: input.phone || null,
            message: input.message || null,
            equipmentInterest: input.equipmentInterest || null,
            source: input.source,
            metadata: input.metadata || null,
          });

          console.log(`[CRM] Lead successfully saved to database`);

          return {
            success: true,
            message: "Lead submitted successfully",
          };
        } catch (error) {
          console.error("[CRM] Error saving lead:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to save lead",
          });
        }
      }),

    /**
     * Get all leads (admin only - requires authentication)
     */
    getAllLeads: publicProcedure.query(async () => {
      try {
        const allLeads = await getAllLeads();
        return allLeads;
      } catch (error) {
        console.error("[CRM] Error fetching leads:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch leads",
        });
      }
    }),

    /**
     * Get leads by source
     */
    getLeadsBySource: publicProcedure
      .input(z.object({ source: z.string() }))
      .query(async ({ input }) => {
        try {
          const sourceLeads = await getLeadsBySource(input.source);
          return sourceLeads;
        } catch (error) {
          console.error("[CRM] Error fetching leads by source:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to fetch leads",
          });
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
