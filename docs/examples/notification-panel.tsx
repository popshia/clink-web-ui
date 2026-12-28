import * as React from "react";
import { NotificationPanel, type Notification } from "@c-link/webui";

const sample: Notification[] = [
  {
    id: "1",
    title: "報表匯出失敗",
    message: "「12 月月報」沒有匯出成功，請再試一次。",
    time: "5 分鐘前",
    action: "重新匯出",
    tone: "danger",
  },
  {
    id: "2",
    title: "資料清理完成",
    message: "已刪除 90 天以前的紀錄。",
    time: "今天 03:00",
    action: "查看紀錄",
    tone: "success",
    read: true,
  },
];

export default function Example() {
  const [items, setItems] = React.useState(sample);
  return (
    <NotificationPanel
      notifications={items}
      onSelect={(picked) =>
        setItems(items.map((item) => (item.id === picked.id ? { ...item, read: true } : item)))
      }
      onMarkAllAsRead={() => setItems(items.map((item) => ({ ...item, read: true })))}
    />
  );
}
