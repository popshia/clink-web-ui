import { ColorChoiceGroup } from "@c-link/webui";

export default function Example() {
  return (
    <ColorChoiceGroup
      label="標籤顏色"
      defaultValue="violet"
      options={[
        { value: "violet", label: "紫色" },
        { value: "blue", label: "藍色" },
        { value: "teal", label: "青色" },
        { value: "amber", label: "橘色" },
      ]}
    />
  );
}
