import { ListChecks } from "lucide-react";
import { AdminDashboardCard } from "~/components/admin";

export default function DailyCard() {
  return (
    <AdminDashboardCard
      href="/admin/habits"
      title="Habits"
      description="Check off today’s habits and review recent days"
      icon={<ListChecks className="size-[18px]" strokeWidth={1.75} />}
    />
  );
}
