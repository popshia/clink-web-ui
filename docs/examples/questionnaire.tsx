import { Questionnaire, toast } from "@c-link/webui";

export default function Example() {
  return (
    <Questionnaire
      className="max-w-120"
      questions={[
        {
          id: "reader",
          title: "這份報表要給誰看？",
          hint: "選一個最接近的答案。",
          options: [
            { value: "manager", label: "主管" },
            { value: "team", label: "團隊成員" },
          ],
        },
        { id: "note", title: "還有什麼需要注意的嗎？", type: "text", limit: 200 },
      ]}
      onComplete={() => toast.success("已儲存你的回答")}
    />
  );
}
