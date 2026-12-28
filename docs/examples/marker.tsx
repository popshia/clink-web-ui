import { Marker } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex max-w-120 flex-col gap-5">
      <Marker type="separator">今天</Marker>
      <Marker type="working">正在搜尋文件</Marker>
    </div>
  );
}
