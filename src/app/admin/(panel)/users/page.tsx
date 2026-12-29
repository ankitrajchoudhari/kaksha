import type { Metadata } from "next";
import { Gate } from "@/components/layout/gate";
import { Users } from "@/features/admin/users";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return (
    <Gate needs="support_learners">
      <Users />
    </Gate>
  );
}
