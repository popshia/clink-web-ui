import { Button, toast } from "@c-link/webui";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast.success("訂單已封存", {
            action: { label: "復原", onClick: () => toast.info("已復原") },
          })
        }
      >
        封存訂單
      </Button>
      <Button variant="secondary" onClick={() => toast.error("無法儲存，請再試一次")}>
        顯示錯誤
      </Button>
    </div>
  );
}
