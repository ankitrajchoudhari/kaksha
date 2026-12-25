import { z } from "zod";

/** Used by the form as people type and again by the service that creates the account. */
export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters."),
});
export type SignUpInput = z.infer<typeof signUpSchema>;
