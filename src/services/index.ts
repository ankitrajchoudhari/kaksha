import * as accounts from "./accounts";
import * as admin from "./admin";
import * as budgets from "./budgets";
import * as catalog from "./catalog";
import * as certificates from "./certificates";
import type { Context } from "./context";
import * as coupons from "./coupons";
import * as enrollment from "./enrollment";
import * as feedback from "./feedback";
import * as jobs from "./jobs";
import * as learning from "./learning";
import * as promotions from "./promotions";
import * as referrals from "./referrals";
import * as system from "./system";
import * as teaching from "./teaching";
import * as trends from "./trends";
import * as wallet from "./wallet";

/**
 * The whole contract between screens and data. A query only reads. A command changes
 * things and either finishes completely or leaves everything as it was.
 */
export const queries = {
  "account.me": accounts.getMe,
  "account.list": accounts.listUsers,
  "account.detail": accounts.getUserDetail,
  "site.info": catalog.getSiteInfo,
  "catalog.list": catalog.listCatalog,
  "catalog.course": catalog.getCoursePage,
  "promotion.live": promotions.listLivePromotions,
  "feedback.live": feedback.listPublicFeedback,
  "enrollment.quote": enrollment.getQuote,
  "wallet.summary": wallet.getWallet,
  "referral.mine": referrals.getMyReferrals,
  "learning.dashboard": learning.getDashboard,
  "learning.room": learning.getCourseRoom,
  "certificate.mine": certificates.listMyCertificates,
  "certificate.verify": certificates.verifyCertificate,
  "certificate.list": certificates.listCertificates,
  "teach.courses": teaching.listMyCourses,
  "teach.course": teaching.getCourseForEditing,
  "teach.roster": teaching.getRoster,
  "admin.overview": admin.getOverview,
  "admin.trends": trends.getTrends,
  "admin.system": system.getSystem,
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
  "admin.feedback": feedback.listFeedback,
  "admin.budgets": budgets.listBudgets,
  "admin.coupons": coupons.listCoupons,
  "admin.referrals": referrals.listReferrals,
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
  "feedback.send": feedback.sendFeedback,
  "certificate.revoke": certificates.revokeCertificate,
  "certificate.issue": certificates.issueManually,
  "teach.create": teaching.createCourse,
  "teach.save": teaching.saveCourse,
  "teach.submit": teaching.submitCourse,
  "teach.addRecording": teaching.addRecording,
  "admin.decide": admin.decideCourse,
  "admin.publishCourse": admin.publishCourse,
  "admin.cancelCourse": admin.cancelCourse,
  "admin.setMeetLink": admin.setMeetLink,
  "admin.addPartner": admin.addPartner,
  "admin.addPartnerLink": admin.addPartnerLink,
  "admin.setPartnerLinkActive": admin.setPartnerLinkActive,
  "admin.saveTemplate": admin.saveEmailTemplate,
  "admin.resendEmail": admin.resendEmail,
  "admin.saveSettings": admin.saveSettings,
  "admin.runJobs": jobs.runJobsNow,
  "admin.fixError": system.fixError,
  "system.reportError": system.reportError,
  "admin.savePromotion": promotions.savePromotion,
  "admin.setPromotionActive": promotions.setPromotionActive,
  "admin.deletePromotion": promotions.deletePromotion,
  "admin.setCourseBanner": promotions.setCourseBanner,
  "admin.publishFeedback": feedback.setFeedbackPublished,
  "admin.saveBudget": budgets.saveBudget,
  "admin.saveCoupon": coupons.saveCoupon,
  "admin.setCouponActive": coupons.setCouponActive,
};

export type QueryName = keyof typeof queries;
export type CommandName = keyof typeof commands;

type Handler = (ctx: Context, input: never) => unknown;
/** `void` when a handler takes no input, so it can be called without one. */
export type InputOf<H extends Handler> = Parameters<H> extends [unknown, infer Input] ? Input : void;
export type OutputOf<H extends Handler> = Awaited<ReturnType<H>>;
