"use client";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Stars } from "@/components/ui/stars";
import { Load } from "@/components/ui/states";
import { Tag } from "@/components/ui/tag";
import { useCommand, useData } from "@/data/hooks";
import { formatDate } from "@/lib/format";
import { AdminTitle } from "./admin-shell";

/** What learners wrote after their workshop. One button puts it on the home page and the workshops' pages. */
export function FeedbackList() {
  const query = useData("admin.feedback", undefined);
  const publish = useCommand("admin.publishFeedback");
  return (
    <>
      <AdminTitle intro="Learners send this when a workshop ends. Publish puts it on the home page and on workshop pages. The words can't be edited here.">Feedback</AdminTitle>
      <Load query={query}>
        {(rows) => (
          <DataTable
            caption="Feedback from learners"
            rows={rows}
            rowKey={(row) => row.id}
            empty="No feedback yet. Learners are asked when their last class has ended."
            exportAs="feedback"
            columns={[
              {
                header: "Learner",
                value: (row) => row.name,
                cell: (row) => (
                  <>
                    <span className="block font-semibold">{row.name}</span>
                    {row.email && <span className="text-muted">{row.email}</span>}
                  </>
                ),
              },
              { header: "Workshop", value: (row) => row.course ?? "", cell: (row) => row.course ?? <span className="text-muted">Not linked</span> },
              { header: "Rating", value: (row) => row.stars, cell: (row) => <Stars value={row.stars} /> },
              { header: "Feedback", value: (row) => row.text, cell: (row) => <p className="min-w-56 max-w-md break-words">{row.text}</p> },
              { header: "Sent", value: (row) => formatDate(row.createdAt), cell: (row) => <span className="whitespace-nowrap">{formatDate(row.createdAt)}</span> },
              {
                header: "On the site",
                value: (row) => (row.publishedAt ? "Yes" : row.mayPublish ? "No" : "Private"),
                cell: (row) =>
                  row.publishedAt ? (
                    <div className="grid justify-items-start gap-2">
                      <Tag tone="good">Live</Tag>
                      <Button size="sm" variant="outline" disabled={publish.isPending} onClick={() => publish.mutate({ id: row.id, published: false })}>
                        Take off
                      </Button>
                    </div>
                  ) : row.mayPublish ? (
                    <Button size="sm" disabled={publish.isPending} onClick={() => publish.mutate({ id: row.id, published: true })}>
                      Publish
                    </Button>
                  ) : (
                    <span className="text-muted">The learner asked to keep this private</span>
                  ),
              },
            ]}
          />
        )}
      </Load>
    </>
  );
}
