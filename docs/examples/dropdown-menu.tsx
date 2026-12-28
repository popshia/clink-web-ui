import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
} from "@c-link/webui";
import { Copy, Ellipsis, Pencil, Trash2 } from "@c-link/webui/icons";

export default function Example() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <IconButton label="更多動作" variant="secondary">
            <Ellipsis />
          </IconButton>
        }
      />
      <DropdownMenuContent>
        <DropdownMenuItem icon={<Pencil />}>編輯</DropdownMenuItem>
        <DropdownMenuItem icon={<Copy />}>建立副本</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Trash2 />} danger>
          刪除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
