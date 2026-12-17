import { redirect } from "next/navigation";

export default function DistributionRedirect() {
  redirect("/dashboard/launches");
}
