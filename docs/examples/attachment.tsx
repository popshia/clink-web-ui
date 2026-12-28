import { Attachment, toast } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Attachment name="12 月月報.pdf" size={2516582} onRemove={() => toast.info("已移除")} />
      <Attachment name="訂單明細.csv" state="uploading" progress={64} />
    </div>
  );
}
