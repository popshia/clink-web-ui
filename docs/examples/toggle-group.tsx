import * as React from "react";
import { ToggleGroup, ToggleGroupItem } from "@c-link/webui";

export default function Example() {
  const [view, setView] = React.useState("list");
  return (
    <ToggleGroup aria-label="檢視方式" value={view} onValueChange={setView}>
      <ToggleGroupItem value="list">列表</ToggleGroupItem>
      <ToggleGroupItem value="card">卡片</ToggleGroupItem>
      <ToggleGroupItem value="map">地圖</ToggleGroupItem>
    </ToggleGroup>
  );
}
