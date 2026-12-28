import { Tab, TabPanel, Tabs, TabsList } from "@c-link/webui";

export default function Example() {
  return (
    <Tabs defaultValue="overview" className="max-w-140">
      <TabsList aria-label="專案">
        <Tab value="overview">總覽</Tab>
        <Tab value="members">成員</Tab>
        <Tab value="logs">紀錄</Tab>
      </TabsList>
      <TabPanel value="overview">專案的重點數字放在這裡。</TabPanel>
      <TabPanel value="members">目前有 12 位成員。</TabPanel>
      <TabPanel value="logs">目前沒有紀錄。</TabPanel>
    </Tabs>
  );
}
