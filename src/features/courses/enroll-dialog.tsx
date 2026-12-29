"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Coins } from "@/components/art/coin";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { useCommand, useData, useMe } from "@/data/hooks";
import type { CoursePage } from "@/services/catalog";

interface EnrollDialogProps {
  course: CoursePage;
  code: string;
  onCodeChange: (code: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EnrollDialog({ course, code, onCodeChange, open, onOpenChange }: EnrollDialogProps) {
  const router = useRouter();
  const me = useMe();
  const quote = useData("enrollment.quote", { courseId: course.id, code }, { enabled: open });
  const [typedName, setTypedName] = useState<string | null>(null);
  const [typedCode, setTypedCode] = useState<string | null>(null);
  const enroll = useCommand("enrollment.enroll", {
    success: "You're enrolled",
    onDone: ({ slug, bonusCoins }) => {
      if (bonusCoins > 0) toast.success(`${bonusCoins} referral coins are in your wallet`);
      router.push(`/learn/${slug}`);
    },
  });
  const name = typedName ?? me.data?.user?.certificateName ?? "";

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Confirm your place" description={course.title}>
      <Load query={quote}>
        {(price) => (
          <form
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              enroll.mutate({ courseId: course.id, code, certificateName: name, expectedPrice: price.price });
            }}
          >
            <TextField
              label="Name on your certificate"
              hint="Printed exactly like this. You can change it in your profile until the certificate is issued."
              required
              value={name}
              onChange={(event) => setTypedName(event.target.value)}
            />
            <div className="flex items-start gap-2">
              <TextField
                label="Coupon or partner code (optional)"
                className="flex-1"
                autoComplete="off"
                spellCheck={false}
                error={price.codeNote || undefined}
                hint={price.discount ? `Applied: ${price.discount}` : undefined}
                value={typedCode ?? code}
                onChange={(event) => setTypedCode(event.target.value.toUpperCase())}
              />
              <Button variant="outline" className="mt-7" onClick={() => onCodeChange((typedCode ?? code).trim())}>
                Apply
              </Button>
            </div>
            <dl className="grid grid-cols-[1fr_auto] gap-y-2 rounded-md bg-marigold-pale p-4">
              <dt>In your wallet</dt>
              <dd className="text-right">
                <Coins amount={price.balance} />
              </dd>
              {price.discount && (
                <>
                  <dt>Usual price</dt>
                  <dd className="tabular text-right">
                    <s>{price.listPrice}</s>
                  </dd>
                </>
              )}
              <dt>This workshop</dt>
              <dd className="tabular text-right font-semibold">−{price.price}</dd>
              <dt className="border-t border-marigold-deep/25 pt-2 font-semibold">{price.canAfford ? "Left after enrolling" : "You need"}</dt>
              <dd className="border-t border-marigold-deep/25 pt-2 text-right">
                {price.canAfford ? <Coins amount={price.balanceAfter} /> : <Coins amount={price.shortBy} className="text-ribbon" />}
              </dd>
            </dl>
            {price.canAfford ? (
              <Button type="submit" size="lg" busy={enroll.isPending} disabled={!name.trim()}>
                Enrol for {price.price} coins
              </Button>
            ) : (
              <ButtonLink href={`/wallet?next=/courses/${course.slug}`} variant="coin" size="lg">
                Recharge your wallet
              </ButtonLink>
            )}
          </form>
        )}
      </Load>
    </Dialog>
  );
}
