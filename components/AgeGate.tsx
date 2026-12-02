import { cookies } from "next/headers";
import AgeGateModal from "@/components/AgeGateModal";

export default async function AgeGate() {
  const store = await cookies();

  // Already confirmed on this browser: show nothing
  if (store.get("age_verified")?.value === "yes") return null;

  return <AgeGateModal />;
}