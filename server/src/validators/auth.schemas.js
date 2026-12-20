import { z } from "zod";

const emailSchema = z
    .string()
    .trim()
    .email("A valid email address is required")
    .transform((email) => email.toLowerCase());

const registrationPasswordSchema = z.string().superRefine((password, context) => {
    if ([...password].length < 12) {
        context.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Password must be at least 12 characters"
        });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        context.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Password must not exceed 72 UTF-8 bytes"
        });
    }
});

export const registerSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    email: emailSchema,
    password: registrationPasswordSchema,
    location: z.string().trim().min(1, "Location is required")
});

export const loginSchema = z.object({
    email: emailSchema,
    password: z.string().min(1, "Password is required").refine(password => Buffer.byteLength(password, "utf8") <= 72, "Password must not exceed 72 UTF-8 bytes")
});
