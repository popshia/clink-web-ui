import { StatCard, UsageCard } from "@c-link/webui";
import { HardDrive, TriangleAlert, Users } from "@c-link/webui/icons";

export default function Example() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard label="本月新增" value="1,284" meta="較上月增加 12%" icon={<Users />} />
      <StatCard label="待處理" value="38" icon={<TriangleAlert />} tone="warning" />
      <UsageCard label="儲存空間" value={86} meta="剩下 14%" icon={<HardDrive />} high />
    </div>
  );
}
