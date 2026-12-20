import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getAdminActor } from "@/modules/auth/access";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  if (!(await getAdminActor())) redirect("/login");
  return children;
}
