import { Request, Response } from "express";
import { z } from "zod";
import { requireApiKey } from "./apiKeyAuth";
import { createLead } from "./db";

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

/**
 * REST API endpoint for submitting leads
 * POST /api/crm/leads
 * 
 * Headers:
 *   x-api-key: <api-key>
 * 
 * Body:
 *   {
 *     "name": "John Doe",
 *     "email": "john@example.com",
 *     "phone": "+1-555-0123",
 *     "message": "Interested in equipment",
 *     "equipmentInterest": "Generator",
 *     "source": "waukesha",
 *     "metadata": "{\"campaign\":\"summer-2026\"}"
 *   }
 */
export async function handleLeadSubmission(req: Request, res: Response) {
  try {
    // Extract API key from request headers
    const apiKey = req.headers["x-api-key"] as string | undefined;

    // Validate API key
    try {
      requireApiKey(apiKey);
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: "Invalid or missing API key",
      });
    }

    // Validate request body
    const validationResult = leadSubmissionSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((err: any) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      
      console.log("[CRM REST API] Validation failed:", errors);
      
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors,
      });
    }

    const input = validationResult.data;

    // Log the incoming lead submission
    console.log(`[CRM REST API] New lead submission from ${input.source}:`, {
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

    console.log(`[CRM REST API] Lead successfully saved to database`);

    return res.status(200).json({
      success: true,
      message: "Lead submitted successfully",
    });
  } catch (error) {
    console.error("[CRM REST API] Error processing lead submission:", error);
    
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
