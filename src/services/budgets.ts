import { DomainError } from "@/domain/errors";
import { requireCapability } from "@/domain/permissions";
import type { BudgetItem, Id } from "@/domain/types";
import { audit, find, type Context } from "./context";
import { activeEnrollments } from "./enrollment";

/** Every workshop with what it may cost, what it has cost and what learners paid for it. Only for people who manage money. */
export function listBudgets(ctx: Context) {
  requireCapability(ctx.actor, "manage_money");
  const { rechargeAmountInr, coinsPerRecharge } = ctx.db.settings;
  return ctx.db.courses.map((course) => {
    const budget = ctx.db.budgets.find((row) => row.courseId === course.id);
    const enrollments = activeEnrollments(ctx, course.id);
    const items = budget?.items ?? [];
    const spentInr = items.reduce((sum, item) => sum + item.amountInr, 0);
    const incomeInr = Math.round((enrollments.reduce((sum, row) => sum + row.coinsCharged, 0) * rechargeAmountInr) / coinsPerRecharge);
    return { id: course.id, title: course.title, status: course.status, learners: enrollments.length, plannedInr: budget?.plannedInr ?? null, items, spentInr, incomeInr, resultInr: incomeInr - spentInr };
  });
}
export type BudgetRow = ReturnType<typeof listBudgets>[number];

export function saveBudget(ctx: Context, input: { courseId: Id; plannedInr: number; items: BudgetItem[] }) {
  requireCapability(ctx.actor, "manage_money");
  const course = find(ctx.db.courses, input.courseId, "course");
  const isAmount = (value: number) => Number.isFinite(value) && value >= 0;
  if (!isAmount(input.plannedInr) || !input.items.every((item) => isAmount(item.amountInr))) throw new DomainError("invalid", "Amounts can't be below zero.");
  if (input.items.some((item) => !item.label.trim())) throw new DomainError("invalid", "Say what each cost was for.");
  const items = input.items.map((item) => ({ label: item.label.trim(), amountInr: item.amountInr }));
  ctx.db.budgets = [...ctx.db.budgets.filter((row) => row.courseId !== course.id), { courseId: course.id, plannedInr: input.plannedInr, items }];
  audit(ctx, "Changed budget", course.title, `₹${input.plannedInr} planned, ₹${items.reduce((sum, item) => sum + item.amountInr, 0)} spent`);
}
