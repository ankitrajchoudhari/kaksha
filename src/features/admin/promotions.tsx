"use client";

import { PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Empty, Load, Skeleton } from "@/components/ui/states";
import { SwitchField } from "@/components/ui/switch-field";
import { Tag } from "@/components/ui/tag";
import type { Tone } from "@/config/catalog";
import { PROMOTION_PLACEMENTS, PROMOTION_STYLES } from "@/config/promotions";
import { useCommand, useData } from "@/data/hooks";
import { PLACEMENTS, type PromotionStatus } from "@/domain/promotions";
import { formatDate } from "@/lib/format";
import { HomeSlide } from "@/features/home/home-slide";
import { PromoBanner } from "@/features/promotions/promo-banner";
import type { PromotionView } from "@/services/promotions";
import { AdminTitle } from "./admin-shell";
import { PromotionEditor } from "./promotion-editor";
import { PREVIEW_WIDTHS, ScaledPreview } from "./scaled-preview";

const STATUS: Record<PromotionStatus, { label: string; tone: Tone }> = {
  live: { label: "Live", tone: "good" },
  scheduled: { label: "Scheduled", tone: "info" },
  ended: { label: "Ended", tone: "neutral" },
  off: { label: "Off", tone: "neutral" },
};

const when = (promotion: PromotionView) => {
  if (!promotion.startsAt && !promotion.endsAt) return "Always";
  const from = promotion.startsAt ? formatDate(promotion.startsAt) : "Now";
  return `${from} to ${promotion.endsAt ? formatDate(promotion.endsAt) : "no end"}`;
};

/** Every promotion, grouped by where it shows, with its live look. "New" and "Edit" open the editor. */
export function Promotions() {
  const query = useData("admin.promotions", undefined);
  const [editing, setEditing] = useState<PromotionView | "new" | null>(null);
  const [deleting, setDeleting] = useState<PromotionView | null>(null);
  const toggle = useCommand("admin.setPromotionActive");

  if (editing) {
    return <PromotionEditor promotion={editing === "new" ? null : editing} onClose={() => setEditing(null)} />;
  }

  return (
    <>
      <AdminTitle
        intro="Every banner on the site: its picture, words, button and dates. Each place shows its live ones one after another, highest priority first. If every home page slide is off, its own two still show."
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus size={18} weight="bold" /> New banner
          </Button>
        }
      >
        Banners and promotions
      </AdminTitle>
      <Load
        query={query}
        skeleton={
          <div className="grid gap-5 lg:grid-cols-2">
            {[0, 1].map((key) => (
              <Skeleton key={key} className="h-80 rounded-2xl" />
            ))}
          </div>
        }
      >
        {(promotions) =>
          promotions.length === 0 ? (
            <Empty title="No promotions yet" action={<Button onClick={() => setEditing("new")}>Create the first one</Button>}>
              A campaign for a festival, one workshop you want to push, or a line of news.
            </Empty>
          ) : (
            <div className="grid gap-12">
              {PLACEMENTS.map((placement) => {
                const here = promotions.filter((row) => row.placement === placement);
                if (here.length === 0) return null;
                return (
                  <section key={placement}>
                    <h2 className="mb-4 text-xl">{PROMOTION_PLACEMENTS[placement].label}</h2>
                    <ul className="grid gap-5 lg:grid-cols-2">
                      {here.map((promotion) => (
                        <li key={promotion.id} className="surface flex flex-col overflow-hidden">
                          <div className="bg-canvas p-4">
                            <div className="pointer-events-none select-none" inert>
                              <ScaledPreview width={PREVIEW_WIDTHS.desktop}>
                                {placement === "home" ? <HomeSlide promotion={promotion} preview /> : <PromoBanner promotion={promotion} preview />}
                              </ScaledPreview>
                            </div>
                          </div>
                          <div className="flex flex-1 flex-col gap-4 p-5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Tag tone={STATUS[promotion.status].tone}>{STATUS[promotion.status].label}</Tag>
                              <Tag>{promotion.builtIn ? "Comes with the home page" : PROMOTION_STYLES[promotion.style].label}</Tag>
                              <span className="ml-auto text-sm text-muted">Priority {promotion.priority}</span>
                            </div>
                            <div>
                              <p className="font-display font-semibold leading-snug">{promotion.headline}</p>
                              <p className="mt-1 text-sm text-muted">{when(promotion)}</p>
                            </div>
                            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                              <SwitchField
                                label="On"
                                checked={promotion.active}
                                onChange={(active) => toggle.mutate({ id: promotion.id, active })}
                              />
                              <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => setEditing(promotion)}>
                                  <PencilSimple size={16} /> Edit
                                </Button>
                                {!promotion.builtIn && (
                                  <Button variant="ghost" size="sm" className="text-ribbon" onClick={() => setDeleting(promotion)} aria-label={`Delete ${promotion.headline}`}>
                                    <Trash size={16} />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          )
        }
      </Load>
      {deleting && <ConfirmDelete promotion={deleting} onClose={() => setDeleting(null)} />}
    </>
  );
}

function ConfirmDelete({ promotion, onClose }: { promotion: PromotionView; onClose: () => void }) {
  const remove = useCommand("admin.deletePromotion", { success: "Promotion deleted", onDone: onClose });
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title="Delete this promotion?"
      description={`"${promotion.headline}" leaves the site straight away. To bring it back later, switch it off instead.`}
    >
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Keep it
        </Button>
        <Button variant="danger" busy={remove.isPending} onClick={() => remove.mutate({ id: promotion.id })}>
          Delete
        </Button>
      </div>
    </Dialog>
  );
}
