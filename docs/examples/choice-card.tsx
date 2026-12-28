import { ChoiceCardGroup } from "@c-link/webui";

export default function Example() {
  return (
    <ChoiceCardGroup
      className="max-w-140"
      label="角色"
      defaultValue="viewer"
      options={[
        { value: "viewer", label: "檢視者", description: "只能查看資料。" },
        { value: "editor", label: "編輯者", description: "可以新增與修改資料。" },
      ]}
    />
  );
}
