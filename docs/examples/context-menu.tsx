import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@c-link/webui";
import { Copy, Pencil, Trash2 } from "@c-link/webui/icons";

export default function Example() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 max-w-120 items-center justify-center rounded-lg border border-dashed border-border-strong type-body-default text-text-secondary">
        在這裡按右鍵，或長按
      </ContextMenuTrigger>
      <ContextMenuContent>
        <DropdownMenuItem icon={<Pencil />}>重新命名</DropdownMenuItem>
        <DropdownMenuItem icon={<Copy />} meta="Ctrl+C">
          複製
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Trash2 />} danger>
          刪除
        </DropdownMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
