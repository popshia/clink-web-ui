import { AlertDialog, Button, toast } from "@c-link/webui";
import { Trash2 } from "@c-link/webui/icons";

export default function Example() {
  return (
    <AlertDialog
      trigger={
        <Button variant="danger-soft" icon={<Trash2 />}>
          刪除專案
        </Button>
      }
      title="刪除專案「官網改版」？"
      description="刪除後無法復原。專案裡的檔案也會一起刪除。"
      confirmLabel="永久刪除"
      onConfirm={async () => {
        // Delete it on the server here. The button shows a spinner until this ends.
        toast.success("專案已刪除");
      }}
    />
  );
}
