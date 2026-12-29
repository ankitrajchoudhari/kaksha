"use client";

import { ArrowLeft, DesktopTower, DeviceMobile, DeviceTablet, Plus, Trash, type Icon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, NumberField, Select, TextField, Textarea } from "@/components/ui/field";
import { BannerPictureField } from "./banner-picture-field";
import { PictureField } from "@/components/ui/picture-field";
import { SwitchField } from "@/components/ui/switch-field";
import { BANNER_SIZE, PHONE_BANNER_SIZE, PRICE_WORD, PROMOTION_PLACEMENTS, PROMOTION_STYLES, PROMOTION_THEMES } from "@/config/promotions";
import { useCommand, useData } from "@/data/hooks";
import { currentTheme, LIMITS, MAX_OFFERS, PLACEMENTS, promotionProblems, STYLES, THEMES, type PromotionInput } from "@/domain/promotions";
import type { ButtonSide, PromotionStyle } from "@/domain/types";
import { cn } from "@/lib/cn";
import { HomeSlide } from "@/features/home/home-slide";
import { PromoBanner } from "@/features/promotions/promo-banner";
import { NO_FILTERS } from "@/services/catalog-filters";
import type { PromotionView } from "@/services/promotions";
import { AdminTitle } from "./admin-shell";
import { CourseSelect } from "./course-select";
import { LinkField } from "./link-field";
import { PREVIEW_WIDTHS, ScaledPreview } from "./scaled-preview";

const BLANK: PromotionInput = {
  placement: "home",
  style: "picture",
  theme: "gradient",
  eyebrow: "",
  headline: "",
  body: "",
  ctaLabel: "See the workshops",
  href: "/courses",
  courseId: null,
  imageUrl: null,
  offers: [],
  startsAt: null,
  endsAt: null,
  active: true,
  priority: 50,
};

const fromView = ({ id: _id, createdAt: _c, updatedAt: _u, course: _course, status: _s, builtIn: _b, ...input }: PromotionView): PromotionInput => ({
  ...input,
  // A promotion saved under an old colour name opens with the scheme it is shown in now.
  theme: currentTheme(input.theme),
});

/** <input type="datetime-local"> speaks the browser's local time without a zone; the data speaks UTC. */
const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);

const DEVICES: { id: keyof typeof PREVIEW_WIDTHS; label: string; icon: Icon }[] = [
  { id: "phone", label: "Phone", icon: DeviceMobile },
  { id: "tablet", label: "Tablet", icon: DeviceTablet },
  { id: "desktop", label: "Desktop", icon: DesktopTower },
];

/**
 * Write or change a promotion, with the real banner beside the form. The same rules the
 * server uses mark mistakes as you type, so a save only fails if someone else got there first.
 */
export function PromotionEditor({ promotion, onClose }: { promotion: PromotionView | null; onClose: () => void }) {
  const [form, setForm] = useState<PromotionInput>(promotion ? fromView(promotion) : BLANK);
  const [device, setDevice] = useState<keyof typeof PREVIEW_WIDTHS>("desktop");
  const [touched, setTouched] = useState(false);
  const catalog = useData("catalog.list", NO_FILTERS);
  const save = useCommand("admin.savePromotion", { success: promotion ? "Banner saved" : "Banner created", onDone: onClose });

  // The home page draws its own two slides, so only their words, button and dates are asked for.
  const builtIn = promotion?.builtIn;
  const picture = form.style === "picture";

  const set = (change: Partial<PromotionInput>) => setForm((current) => ({ ...current, ...change }));
  const problems = promotionProblems(form);
  const errorFor = (field: string) => (touched ? problems.find((problem) => problem.field === field)?.message : undefined);
  const course = catalog.data?.courses.find((row) => row.id === form.courseId) ?? null;

  const draft = { ...form, headline: form.headline || "Your headline", course };

  function chooseCourse(id: string) {
    const picked = catalog.data?.courses.find((row) => row.id === id);
    // Start from the course's own words; the admin can change them.
    set({ courseId: id || null, headline: form.headline || picked?.title || "", body: form.body || picked?.summary || "" });
  }

  function chooseStyle(style: PromotionStyle) {
    set({ style, ...(style === "course" ? { href: "", ctaLabel: form.ctaLabel || "See the workshop" } : {}) });
  }

  return (
    <>
      <AdminTitle
        intro="Changes show on the site as soon as you save."
        action={
          <Button variant="ghost" onClick={onClose}>
            <ArrowLeft size={18} /> All banners
          </Button>
        }
      >
        {promotion ? "Edit banner" : "New banner"}
      </AdminTitle>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <form
          className="surface grid gap-6 p-5 md:p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setTouched(true);
            if (problems.length === 0) save.mutate({ ...form, id: promotion?.id });
          }}
        >
          {!builtIn && <><fieldset className="grid gap-2.5">
            <legend className="mb-2 text-base font-semibold">Style</legend>
            {STYLES.map((style) => (
              <label
                key={style}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-colors",
                  form.style === style ? "border-brand bg-canvas" : "border-line hover:border-ink/25",
                )}
              >
                <input type="radio" name="style" className="mt-1 accent-brand" checked={form.style === style} onChange={() => chooseStyle(style)} />
                <span>
                  <span className="block font-semibold">{PROMOTION_STYLES[style].label}</span>
                  <span className="text-sm text-muted">{PROMOTION_STYLES[style].hint}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <Field label="Shows on">
            {(field) => (
              <Select {...field} value={form.placement} onChange={(event) => set({ placement: event.target.value as PromotionInput["placement"] })}>
                {PLACEMENTS.map((placement) => (
                  <option key={placement} value={placement}>
                    {PROMOTION_PLACEMENTS[placement].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          {picture ? (
            <>
              <BannerPictureField label="Banner picture" frame={BANNER_SIZE} value={form.imageUrl} onChange={(imageUrl) => set({ imageUrl })} error={errorFor("imageUrl")} />
              <BannerPictureField label="Picture for phones (optional)" frame={PHONE_BANNER_SIZE} value={form.phoneImageUrl ?? null} onChange={(phoneImageUrl) => set({ phoneImageUrl })} error={errorFor("phoneImageUrl")} />
            </>
          ) : <fieldset>
            <legend className="mb-2.5 text-base font-semibold">Colours</legend>
            <div className="flex flex-wrap items-start gap-2.5">
              {THEMES.map((theme) => (
                <div key={theme}>
                  <label
                    className={cn(
                      "flex w-fit cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3.5 text-sm font-medium transition-colors has-[:focus-visible]:focus-ring",
                      form.theme === theme ? "border-brand" : "border-line hover:border-ink/25",
                    )}
                  >
                    <input type="radio" name="theme" className="sr-only" checked={form.theme === theme} onChange={() => set({ theme })} />
                    <span className="size-6 rounded-full ring-1 ring-inset ring-ink/10" style={{ background: PROMOTION_THEMES[theme].swatch }} />
                    {PROMOTION_THEMES[theme].label}
                  </label>
                  {PROMOTION_THEMES[theme].hint && <p className="mt-1.5 text-sm text-muted">{PROMOTION_THEMES[theme].hint}</p>}
                </div>
              ))}
            </div>
          </fieldset>}</>}

          {form.style === "course" && <CourseSelect value={form.courseId ?? ""} onChange={chooseCourse} />}
          {form.style === "course" && errorFor("courseId") && <p className="-mt-4 text-sm font-medium text-ribbon">{errorFor("courseId")}</p>}

          {!picture && !builtIn && <TextField
            label="Small label"
            hint={`Above the headline, optional. ${form.eyebrow.length}/${LIMITS.eyebrow}`}
            maxLength={LIMITS.eyebrow}
            value={form.eyebrow}
            onChange={(event) => set({ eyebrow: event.target.value })}
            error={errorFor("eyebrow")}
          />}
          <TextField
            label={picture ? "What the banner says" : "Headline"}
            hint={picture ? "Not shown on the picture. It is read out to people who can't see it." : `${form.headline.length}/${LIMITS.headline}`}
            maxLength={LIMITS.headline}
            value={form.headline}
            onChange={(event) => set({ headline: event.target.value })}
            error={errorFor("headline")}
          />
          {form.style !== "announcement" && !picture && (
            <Field label="Text" hint={builtIn === "offer" ? `Write ${PRICE_WORD} where today's lowest price should stand.` : `${form.body.length}/${LIMITS.body}`} error={errorFor("body")}>
              {(field) => <Textarea {...field} maxLength={LIMITS.body} value={form.body} onChange={(event) => set({ body: event.target.value })} />}
            </Field>
          )}

          <fieldset className="grid gap-4">
            <legend className="mb-2 text-base font-semibold">Button</legend>
            <TextField
              label="Words on the button"
              hint={picture ? "Empty means no button: the whole picture is the link." : "Empty means no button."}
              maxLength={LIMITS.ctaLabel}
              value={form.ctaLabel}
              onChange={(event) => set({ ctaLabel: event.target.value })}
              error={errorFor("ctaLabel")}
            />
            <LinkField value={form.href} onChange={(href) => set({ href })} ownPage={form.style === "course"} error={errorFor("href")} />
            {picture && form.ctaLabel && (
              <Field label="Place on the picture">
                {(field) => (
                  <Select {...field} value={form.buttonSide ?? "left"} onChange={(event) => set({ buttonSide: event.target.value as ButtonSide })}>
                    <option value="left">Left</option>
                    <option value="middle">Middle</option>
                    <option value="right">Right</option>
                  </Select>
                )}
              </Field>
            )}
          </fieldset>

          {form.style === "campaign" && !builtIn && <OffersEditor form={form} set={set} error={errorFor("offers")} />}

          {form.style !== "announcement" && !picture && !builtIn && (
            <>
              <PictureField
                label="Banner picture"
                hint={form.style === "campaign" ? "Shown when there are no offers. Optional." : "Without one, the workshop's own picture is used."}
                value={form.imageUrl}
                onChange={(imageUrl) => set({ imageUrl })}
              />
              <TextField
                label="Or a picture's address"
                placeholder="https://… or /images/…"
                value={form.imageUrl?.startsWith("data:") ? "" : (form.imageUrl ?? "")}
                onChange={(event) => set({ imageUrl: event.target.value || null })}
                error={errorFor("imageUrl")}
              />
            </>
          )}

          <div className="grid gap-4">
            <TextField label="Starts" type="datetime-local" hint="Empty means now." value={toLocalInput(form.startsAt)} onChange={(event) => set({ startsAt: fromLocalInput(event.target.value) })} />
            <TextField
              label="Ends"
              type="datetime-local"
              hint="Empty means no end."
              value={toLocalInput(form.endsAt)}
              onChange={(event) => set({ endsAt: fromLocalInput(event.target.value) })}
              error={errorFor("endsAt")}
            />
          </div>
          <div className="grid items-end gap-4 sm:grid-cols-2">
            <NumberField label="Priority" hint="0 to 100. Higher shows first." min={0} max={100} value={form.priority} onChange={(priority) => set({ priority: priority ?? 0 })} error={errorFor("priority")} />
            <SwitchField label="On" checked={form.active} onChange={(active) => set({ active })} />
          </div>

          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <Button type="submit" busy={save.isPending} disabled={touched && problems.length > 0}>
              {promotion ? "Save changes" : "Create banner"}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>

        <section aria-label="Preview" className="xl:sticky xl:top-24">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow text-muted">Preview</p>
            <div role="radiogroup" aria-label="Preview size" className="flex rounded-full border border-line bg-paper p-1">
              {DEVICES.map(({ id, label, icon: DeviceIcon }) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={device === id}
                  onClick={() => setDevice(id)}
                  className={cn("flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition-colors", device === id ? "bg-brand text-chalk" : "text-muted hover:text-ink")}
                >
                  <DeviceIcon size={16} /> {label}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-canvas p-4 md:p-6">
            <ScaledPreview width={PREVIEW_WIDTHS[device]}>
              {form.placement === "home" ? <HomeSlide promotion={{ ...draft, builtIn }} preview /> : <PromoBanner promotion={draft} preview />}
            </ScaledPreview>
          </div>
        </section>
      </div>
    </>
  );
}

function OffersEditor({ form, set, error }: { form: PromotionInput; set: (change: Partial<PromotionInput>) => void; error?: string }) {
  const change = (index: number, value: Partial<PromotionInput["offers"][number]>) =>
    set({ offers: form.offers.map((offer, at) => (at === index ? { ...offer, ...value } : offer)) });
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-base font-semibold">Offer boxes</legend>
      <p className="-mt-1 text-sm text-muted">Up to {MAX_OFFERS}. Each has a title and a short note in its footer.</p>
      {form.offers.map((offer, index) => (
        <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)_auto] items-end gap-2 rounded-xl bg-canvas p-3">
          <TextField label={`Offer ${index + 1}`} maxLength={LIMITS.offerTitle} value={offer.title} onChange={(event) => change(index, { title: event.target.value })} />
          <TextField label="Note" maxLength={LIMITS.offerNote} placeholder="Up to 50% off" value={offer.note} onChange={(event) => change(index, { note: event.target.value })} />
          <Button variant="ghost" size="icon" aria-label={`Remove offer ${index + 1}`} onClick={() => set({ offers: form.offers.filter((_, at) => at !== index) })}>
            <Trash size={18} />
          </Button>
        </div>
      ))}
      {form.offers.length < MAX_OFFERS && (
        <Button variant="outline" size="sm" className="justify-self-start" onClick={() => set({ offers: [...form.offers, { title: "", note: "" }] })}>
          <Plus size={16} weight="bold" /> Add offer
        </Button>
      )}
      {error && <p className="text-sm font-medium text-ribbon">{error}</p>}
    </fieldset>
  );
}
