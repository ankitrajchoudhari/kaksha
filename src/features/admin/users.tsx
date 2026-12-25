"use client";

import { useDeferredValue, useState } from "react";
import { Coins } from "@/components/art/coin";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Dialog } from "@/components/ui/dialog";
import { Field, NumberField, Textarea, TextField } from "@/components/ui/field";
import { Load } from "@/components/ui/states";
import { SwitchField } from "@/components/ui/switch-field";
import { Tag } from "@/components/ui/tag";
import { useCommand, useData, useMe } from "@/data/hooks";
import { can } from "@/domain/permissions";
import type { Role, User } from "@/domain/types";
import { AdminTitle } from "./admin-shell";

const ROLE_LABEL: Record<Role, string> = { learner: "Learner", instructor: "Instructor", support: "Support", admin: "Admin" };
const ROLES = Object.keys(ROLE_LABEL) as Role[];

export function Users() {
  const [search, setSearch] = useState("");
  const query = useData("account.list", { search: useDeferredValue(search) });
  const me = useMe().data?.user;
  const [access, setAccess] = useState<User | null>(null);
  const [wallet, setWallet] = useState<User | null>(null);
  return (
    <>
      <AdminTitle>Users</AdminTitle>
      <TextField label="Search by name or email" type="search" className="mb-6 max-w-md" value={search} onChange={(event) => setSearch(event.target.value)} />
      <Load query={query}>
        {(users) => (
          <DataTable
            caption="People with an account"
            rows={users}
            rowKey={(row) => row.id}
            empty="Nobody matches that search."
            exportAs="users"
            columns={[
              {
                header: "Name",
                value: (row) => row.name,
                cell: (row) => (
                  <>
                    <span className="block font-semibold">{row.name}</span>
                    <span className="text-muted">{row.email}</span>
                  </>
                ),
              },
              {
                header: "Roles",
                value: (row) => row.roles.map((role) => ROLE_LABEL[role]).join(", "),
                cell: (row) => (
                  <>
                    {row.roles.map((role) => ROLE_LABEL[role]).join(", ")} {!row.active && <Tag tone="bad">Deactivated</Tag>}
                  </>
                ),
              },
              { header: "Courses", numeric: true, value: (row) => row.enrollments, cell: (row) => row.enrollments },
              { header: "Wallet", numeric: true, value: (row) => row.balance, cell: (row) => <Coins amount={row.balance} size={16} /> },
              {
                header: "Action",
                cell: (row) => (
                  <div className="flex gap-2">
                    {can(me, "manage_money") && (
                      <Button size="sm" variant="outline" onClick={() => setWallet(row)}>
                        Adjust coins
                      </Button>
                    )}
                    {can(me, "manage_settings") && row.id !== me?.id && (
                      <Button size="sm" variant="outline" onClick={() => setAccess(row)}>
                        Access
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Load>
      {access && <AccessDialog key={access.id} user={access} onClose={() => setAccess(null)} />}
      {wallet && <AdjustDialog key={wallet.id} user={wallet} onClose={() => setWallet(null)} />}
    </>
  );
}

function AccessDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [roles, setRoles] = useState(user.roles);
  const [active, setActive] = useState(user.active);
  const save = useCommand("account.setAccess", { success: "Access saved", onDone: onClose });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={`Access for ${user.name}`}>
      <div className="grid gap-5">
        {ROLES.map((role) => (
          <SwitchField key={role} label={ROLE_LABEL[role]} checked={roles.includes(role)} onChange={(on) => setRoles(on ? [...roles, role] : roles.filter((item) => item !== role))} />
        ))}
        <div className="border-t border-line pt-5">
          <SwitchField label="Account is active" hint="A deactivated person can't log in." checked={active} onChange={setActive} />
        </div>
        <Button busy={save.isPending} disabled={roles.length === 0} onClick={() => save.mutate({ userId: user.id, roles, active })}>
          Save access
        </Button>
      </div>
    </Dialog>
  );
}

function AdjustDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [coins, setCoins] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const adjust = useCommand("wallet.adjust", { success: "Wallet adjusted", onDone: onClose });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={`Adjust ${user.name}'s coins`} description="This goes in the audit log with your name and reason.">
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          adjust.mutate({ userId: user.id, coins: coins ?? 0, reason });
        }}
      >
        <NumberField label="Coins" hint="Use a minus sign to take coins away." step={1} value={coins} onChange={setCoins} />
        <Field label="Reason">{(field) => <Textarea {...field} value={reason} onChange={(event) => setReason(event.target.value)} />}</Field>
        <Button type="submit" busy={adjust.isPending} disabled={!coins || !reason.trim()}>
          Save adjustment
        </Button>
      </form>
    </Dialog>
  );
}
