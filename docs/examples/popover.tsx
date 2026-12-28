import { Button, Field, Input, Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@c-link/webui";

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary">重新命名</Button>} />
      <PopoverContent title="重新命名" actions={<PopoverClose render={<Button size="sm">套用</Button>} />}>
        <Field label="名稱">
          <Input defaultValue="官網改版" />
        </Field>
      </PopoverContent>
    </Popover>
  );
}
