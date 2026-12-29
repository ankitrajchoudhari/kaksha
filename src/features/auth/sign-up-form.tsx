"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useAuth, useCommand } from "@/data/hooks";
import { signUpSchema } from "@/domain/sign-up";
import { forgetReferral, rememberReferral, savedReferral } from "@/features/referrals/referral-code";
import { safeNext } from "./next-path";

type Fields = Record<"name" | "email" | "password", string>;

export function SignUpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { logIn } = useAuth();
  const [values, setValues] = useState<Fields>({ name: "", email: params.get("email") ?? "", password: "" });
  const [errors, setErrors] = useState<Partial<Fields>>({});
  const fromLink = params.get("ref") ?? "";
  const [referral, setReferral] = useState(fromLink);
  useEffect(() => {
    if (fromLink) rememberReferral(fromLink);
    else setReferral(savedReferral());
  }, [fromLink]);
  const signUp = useCommand("account.signUp", { quiet: true });
  const bind = (key: keyof Fields) => ({
    value: values[key],
    error: errors[key],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [key]: event.target.value }),
  });

  async function submit() {
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
      const { name, email, password } = parsed.error.flatten().fieldErrors;
      return setErrors({ name: name?.[0], email: email?.[0], password: password?.[0] });
    }
    setErrors({});
    try {
      await signUp.mutateAsync({ ...parsed.data, referral });
      forgetReferral();
      await logIn(parsed.data);
      router.push(next ?? "/courses");
    } catch (reason) {
      setErrors({ email: reason instanceof Error ? reason.message : "Signing up didn't work. Try again." });
    }
  }

  return (
    <>
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <TextField label="Full name" autoComplete="name" {...bind("name")} />
        <TextField label="Email" type="email" autoComplete="email" {...bind("email")} />
        <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." {...bind("password")} />
        <TextField label="Friend's referral code (optional)" autoComplete="off" spellCheck={false} value={referral} onChange={(event) => setReferral(event.target.value.toUpperCase())} />
        <Button type="submit" size="lg" busy={signUp.isPending}>
          Create account
        </Button>
      </form>
      <p className="mt-5">
        Already have an account?{" "}
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold underline underline-offset-2">
          Log in
        </Link>
      </p>
    </>
  );
}
