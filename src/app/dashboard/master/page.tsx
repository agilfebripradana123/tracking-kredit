import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { MasterClient } from "./master-client";

export default async function MasterPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") redirect("/dashboard");
  return <MasterClient />;
}
