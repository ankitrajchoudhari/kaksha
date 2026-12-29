import { COMPANY } from "./brand";
import type { Settings } from "@/domain/types";

/** Starting values from the design document. Admin settings override them at run time. */
export const DEFAULT_SETTINGS: Settings = {
  organisationName: COMPANY,
  organisationAddress: "Add your organisation's address in Admin settings",
  organisationContact: "support@example.com",
  invoicePrefix: "INV",
  rechargeAmountInr: 1000,
  coinsPerRecharge: 1000,
  recordingRetentionDays: 30,
  participationThresholdPercent: 75,
  joinWindowMinutesBefore: 30,
  certificateDelayHours: 3,
  cpeCreditsPerHour: 1,
  reminderHoursBefore: [24, 1],
  partnerDiscountPercent: 10,
  partnerCodeMemoryDays: 30,
  referralReferrerCoins: 50,
  referralFriendCoins: 100,
  meetLinkMode: "google_calendar",
};
