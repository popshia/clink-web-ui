import { Trace, TraceLine } from "@c-link/webui";
import { FileText, Search } from "@c-link/webui/icons";

export default function Example() {
  return (
    <Trace className="max-w-120" seconds={12} defaultOpen>
      <TraceLine icon={<Search />} title="搜尋文件" detail="3 個結果">
        月報、客訴紀錄、訂單明細
      </TraceLine>
      <TraceLine icon={<FileText />} title="讀取「12 月月報」" detail="24 頁" />
    </Trace>
  );
}
