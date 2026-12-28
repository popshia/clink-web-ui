import { DropdownMenuCheckboxItem, DropdownMenuItem, Menubar, MenubarMenu } from "@c-link/webui";

export default function Example() {
  return (
    <Menubar aria-label="編輯器選單">
      <MenubarMenu label="檔案">
        <DropdownMenuItem meta="Ctrl+N">新增</DropdownMenuItem>
        <DropdownMenuItem meta="Ctrl+S">儲存</DropdownMenuItem>
      </MenubarMenu>
      <MenubarMenu label="檢視">
        <DropdownMenuCheckboxItem defaultChecked>側邊欄</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem>尺規</DropdownMenuCheckboxItem>
      </MenubarMenu>
    </Menubar>
  );
}
