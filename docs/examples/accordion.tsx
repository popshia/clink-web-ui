import { Accordion, AccordionItem } from "@c-link/webui";

export default function Example() {
  return (
    <Accordion className="max-w-120" defaultValue={["export"]}>
      <AccordionItem value="export" title="可以匯出哪些格式？">
        CSV 和 Excel。一次最多十萬筆。
      </AccordionItem>
      <AccordionItem value="delete" title="刪除的資料可以找回來嗎？">
        三十天內可以從垃圾桶還原。
      </AccordionItem>
    </Accordion>
  );
}
