"use client";

import { Coins } from "@/components/art/coin";
import { DataTable } from "@/components/ui/data-table";
import { Load } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { useData } from "@/data/hooks";
import { formatDate } from "@/lib/format";
import { AdminTitle } from "./admin-shell";

const Person = ({ name, email }: { name: string; email: string }) => (
  <>
    <span className="block font-semibold">{name}</span>
    <span className="text-muted">{email}</span>
  </>
);

/** Who invited whom, and which invites have paid out. The amounts are in Settings. */
export function Referrals() {
  const query = useData("admin.referrals", undefined);
  return (
    <>
      <AdminTitle intro="Both people get their coins by themselves when the friend joins a first workshop that costs enough. Change the amounts in Settings.">Referrals</AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Referrals"
            rows={rows}
            rowKey={(row) => row.id}
            empty="Nobody has signed up with a friend's code yet."
            exportAs="referrals"
            columns={[
              { header: "Invited by", value: (row) => row.referrer, cell: (row) => <Person name={row.referrer} email={row.referrerEmail} /> },
              { header: "Code", value: (row) => row.code, cell: (row) => <span className="tabular whitespace-nowrap">{row.code}</span> },
              { header: "Friend", value: (row) => row.friend, cell: (row) => <Person name={row.friend} email={row.friendEmail} /> },
              { header: "Signed up", value: (row) => formatDate(row.createdAt), cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
              { header: "Status", value: (row) => (row.rewardedAt ? "Paid out" : "Waiting"), cell: (row) => <Tag tone={row.rewardedAt ? "good" : "neutral"}>{row.rewardedAt ? "Paid out" : "Waiting for a workshop"}</Tag> },
              { header: "Workshop", value: (row) => row.course ?? "", cell: (row) => row.course },
              { header: "Coins", numeric: true, value: (row) => row.referrerCoins + row.friendCoins, cell: (row) => row.rewardedAt && <Coins amount={row.referrerCoins + row.friendCoins} size={16} /> },
            ]}
          />
        )}
      </Load>
    </>
  );
}
