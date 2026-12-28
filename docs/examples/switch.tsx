import * as React from "react";
import { Switch, toast } from "@c-link/webui";

export default function Example() {
  const [on, setOn] = React.useState(true);
  return (
    <Switch
      label="每日報表"
      checked={on}
      onCheckedChange={(next) => {
        setOn(next);
        toast.success(next ? "已開啟每日報表" : "已關閉每日報表", {
          action: { label: "復原", onClick: () => setOn(!next) },
        });
      }}
    />
  );
}
