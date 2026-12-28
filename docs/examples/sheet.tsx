import { Button, Field, Input, Sheet, SheetClose, SheetContent, SheetTrigger, Textarea } from "@c-link/webui";

export default function Example() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary">編輯人員</Button>} />
      <SheetContent
        title="編輯人員"
        subtitle="儲存後立即生效"
        footer={
          <>
            <SheetClose render={<Button variant="secondary">取消</Button>} />
            <SheetClose render={<Button>儲存</Button>} />
          </>
        }
      >
        <Field label="姓名">
          <Input defaultValue="王小明" />
        </Field>
        <Field label="電子郵件">
          <Input defaultValue="ming@example.com" />
        </Field>
        <Field label="備註" optional>
          <Textarea />
        </Field>
      </SheetContent>
    </Sheet>
  );
}
