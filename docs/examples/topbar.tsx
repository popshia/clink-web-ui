import * as React from "react";
import { LanguageSwitch, SystemHealth, Topbar, type Locale } from "@c-link/webui";

export default function Example() {
  const [language, setLanguage] = React.useState<Locale>("zh-TW");
  return (
    <Topbar section="工作區" page="總覽">
      <SystemHealth status="normal">系統正常</SystemHealth>
      <LanguageSwitch value={language} onValueChange={setLanguage} />
    </Topbar>
  );
}
