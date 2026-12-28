import { Resizable } from "@c-link/webui";

export default function Example() {
  return (
    <Resizable label="清單寬度" defaultSize={35} min={25} max={70} className="h-40">
      <div className="p-4 type-body-default">清單</div>
      <div className="p-4 type-body-default">內容</div>
    </Resizable>
  );
}
