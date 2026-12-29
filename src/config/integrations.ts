import { CalendarCheck, CreditCard, DiscordLogo, EnvelopeSimple, GoogleLogo, HardDrives, TelegramLogo, WhatsappLogo, type Icon } from "@phosphor-icons/react";

export interface Integration {
  name: string;
  purpose: string;
  icon: Icon;
  /** Names from .env.example. */
  keys: string[];
}

export const INTEGRATIONS: Integration[] = [
  { name: "Razorpay", purpose: "Takes the wallet recharge", icon: CreditCard, keys: ["NEXT_PUBLIC_RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET"] },
  { name: "Email", purpose: "Sends links, invoices and certificates. Works with Resend or any other SMTP service", icon: EnvelopeSimple, keys: ["SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD", "EMAIL_FROM"] },
  { name: "Google Meet", purpose: "Creates a Meet link for every class on approval", icon: CalendarCheck, keys: ["GOOGLE_SERVICE_ACCOUNT_JSON", "GOOGLE_ORGANIZER_EMAIL"] },
  { name: "Google sign-in", purpose: "Lets people log in with Google", icon: GoogleLogo, keys: ["AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"] },
  { name: "Recording storage", purpose: "Keeps encrypted recordings", icon: HardDrives, keys: ["S3_ENDPOINT", "S3_ACCESS_KEY", "S3_SECRET_KEY"] },
  { name: "Telegram", purpose: "Announces new workshops (phase 2)", icon: TelegramLogo, keys: ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHANNEL_ID"] },
  { name: "Discord", purpose: "Announces new workshops (phase 2)", icon: DiscordLogo, keys: ["DISCORD_WEBHOOK_URL"] },
  { name: "WhatsApp", purpose: "Group invites and announcements (phase 3)", icon: WhatsappLogo, keys: ["WHATSAPP_ACCESS_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"] },
];
