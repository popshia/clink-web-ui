import { Button, Drawer, DrawerClose, DrawerContent, DrawerTrigger, Item } from "@c-link/webui";
import { FileText } from "@c-link/webui/icons";

export default function Example() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary">分享檔案</Button>} />
      <DrawerContent
        title="分享檔案"
        description="選擇要怎麼分享這個檔案。"
        footer={
          <>
            <Button size="lg">複製連結</Button>
            <DrawerClose render={<Button size="lg" variant="secondary" />}>取消</DrawerClose>
          </>
        }
      >
        <Item icon={<FileText />} title="每週報表" description="2.4 MB" variant="muted" />
      </DrawerContent>
    </Drawer>
  );
}
