import type { EmailTemplate, EmailTemplateId } from "@/domain/types";

/** {{placeholders}} are filled by services/email. Admins can edit every template. */
export const DEFAULT_EMAIL_TEMPLATES: Record<EmailTemplateId, EmailTemplate> = {
  welcome: {
    subject: "Verify your email to start on {{organisation}}",
    body: "Hi {{name}}, open this link to verify your email address: {{url}}",
  },
  recharge_succeeded: {
    subject: "{{coins}} coins added to your wallet",
    body: "Hi {{name}}, we received Rs {{amount}} and added {{coins}} coins. Your balance is {{balance}} coins. Invoice {{invoice}} is attached.",
  },
  recharge_failed: {
    subject: "Your recharge did not go through",
    body: "Hi {{name}}, the payment of Rs {{amount}} was not completed, so no coins were added. You can try again from your wallet: {{url}}",
  },
  enrolled: {
    subject: "You're enrolled in {{course}}",
    body: "Hi {{name}}, your workshop room is ready: {{url}}. Classes: {{dates}}. {{whatsapp}}",
  },
  session_reminder: {
    subject: "{{course}}: class on {{date}}",
    body: "Hi {{name}}, {{session}} starts on {{date}}. Join with your personal link: {{url}}. The link marks your attendance, so please don't forward it.",
  },
  recording_added: {
    subject: "Recording ready: {{session}}",
    body: "Hi {{name}}, the recording of {{session}} is in your workshop room until {{date}}: {{url}}",
  },
  recording_expiring: {
    subject: "Recording leaving soon: {{session}}",
    body: "Hi {{name}}, you can watch {{session}} until {{date}}. After that it is deleted: {{url}}",
  },
  certificate_issued: {
    subject: "Your certificate for {{course}}",
    body: "Hi {{name}}, you earned {{credits}} CPE credits. Your certificate is attached, and anyone can check it here: {{url}}",
  },
  course_submitted: {
    subject: "Review needed: {{course}}",
    body: "{{name}} submitted {{course}} for approval. Review it here: {{url}}",
  },
  course_decision: {
    subject: "{{course}}: {{decision}}",
    body: "Hi {{name}}, your workshop {{course}} was reviewed. Decision: {{decision}}. {{comment}}",
  },
  complimentary_invite: {
    subject: "You've been given a free place in {{course}}",
    body: "Sign up with this email address and you'll be enrolled automatically: {{url}}",
  },
  partner_link_used: {
    subject: "Your link was used for {{course}}",
    body: "Hi {{name}}, someone enrolled in {{course}} through your link on {{date}}. Total enrolments through this link: {{total}}.",
  },
};
