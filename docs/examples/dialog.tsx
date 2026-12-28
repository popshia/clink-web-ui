import * as React from "react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  Input,
  toast,
} from "@c-link/webui";

export default function Example() {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button>新增專案</Button>} />
      <DialogContent
        title="新增專案"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setOpen(false);
          toast.success(`已新增「${data.get("name")}」`);
        }}
        footer={
          <>
            <DialogClose render={<Button variant="secondary">取消</Button>} />
            <Button type="submit">儲存</Button>
          </>
        }
      >
        <Field label="專案名稱" name="name">
          <Input defaultValue="官網改版" />
        </Field>
      </DialogContent>
    </Dialog>
  );
}
