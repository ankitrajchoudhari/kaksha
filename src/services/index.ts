import * as accounts from "./accounts";
import * as admin from "./admin";
import * as catalog from "./catalog";
import * as certificates from "./certificates";
import type { Context } from "./context";
import * as enrollment from "./enrollment";
import * as jobs from "./jobs";
import * as learning from "./learning";
import * as promotions from "./promotions";
import * as teaching from "./teaching";
import * as wallet from "./wallet";

/**
 * The whole contract between screens and data. A query only reads. A command changes
 * things and either finishes completely or leaves everything as it was.
 */
export const queries = {
  "account.me": accounts.getMe,
  "account.list": accounts.listUsers,
  "site.info": catalog.getSiteInfo,
  "catalog.list": catalog.listCatalog,
  "catalog.course": catalog.getCoursePage,
  "promotion.live": promotions.listLivePromotions,
  "enrollment.quote": enrollment.getQuote,
  "wallet.summary": wallet.getWallet,
  "learning.dashboard": learning.getDashboard,
  "learning.room": learning.getCourseRoom,
  "certificate.mine": certificates.listMyCertificates,
  "certificate.verify": certificates.verifyCertificate,
  "certificate.list": certificates.listCertificates,
  "teach.courses": teaching.listMyCourses,
  "teach.course": teaching.getCourseForEditing,
  "teach.roster": teaching.getRoster,
  "admin.overview": admin.getOverview,
  "admin.courses": admin.listCourses,
  "admin.review": admin.getReview,
  "admin.sessions": admin.listSessions,
  "admin.ledger": admin.listLedger,
  "admin.payments": admin.listPayments,
  "admin.partners": admin.listPartners,
  "admin.grants": admin.listGrants,
  "admin.emails": admin.listEmails,
  "admin.settings": admin.getSettings,
  "admin.report": admin.getReport,
  "admin.audit": admin.listAudit,
  "admin.promotions": promotions.listPromotions,
};

export const commands = {
  "account.signUp": accounts.signUp,
  "account.find": accounts.findAccount,
  "account.update": accounts.updateProfile,
  "account.setAccess": accounts.setUserAccess,
  "wallet.startRecharge": wallet.startRecharge,
  "wallet.settle": wallet.settlePayment,
  "wallet.adjust": wallet.adjustWallet,
  "enrollment.enroll": enrollment.enroll,
  "enrollment.grant": enrollment.grantComplimentary,
  "learning.join": learning.redeemJoinPass,
  "certificate.revoke": certificates.revokeCertificate,
  "certificate.issue": certificates.issueManually,
  "teach.create": teaching.createCourse,
  "teach.save": teaching.saveCourse,
  "teach.submit": teaching.submitCourse,
  "teach.addRecording": teaching.addRecording,
  "admin.decide": admin.decideCourse,
  "admin.cancelCourse": admin.cancelCourse,
  "admin.setMeetLink": admin.setMeetLink,
  "admin.addPartner": admin.addPartner,
  "admin.addPartnerLink": admin.addPartnerLink,
  "admin.setPartnerLinkActive": admin.setPartnerLinkActive,
  "admin.saveTemplate": admin.saveEmailTemplate,
  "admin.resendEmail": admin.resendEmail,
  "admin.saveSettings": admin.saveSettings,
  "admin.runJobs": jobs.runJobsNow,
  "admin.savePromotion": promotions.savePromotion,
  "admin.setPromotionActive": promotions.setPromotionActive,
  "admin.deletePromotion": promotions.deletePromotion,
};

export type QueryName = keyof typeof queries;
export type CommandName = keyof typeof commands;

type Handler = (ctx: Context, input: never) => unknown;
/** `void` when a handler takes no input, so it can be called without one. */
export type InputOf<H extends Handler> = Parameters<H> extends [unknown, infer Input] ? Input : void;
export type OutputOf<H extends Handler> = Awaited<ReturnType<H>>;
