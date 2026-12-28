import * as React from "react";
import { Toggle } from "@c-link/webui";
import { Bold, Italic } from "@c-link/webui/icons";

export default function Example() {
  const [bold, setBold] = React.useState(true);
  return (
    <div className="flex gap-1">
      <Toggle label="粗體" icon={<Bold />} pressed={bold} onPressedChange={setBold} />
      <Toggle label="斜體" icon={<Italic />} />
    </div>
  );
}
