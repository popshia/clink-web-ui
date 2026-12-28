import { Alert, InlineNote, TextLink } from "@c-link/webui";

export default function Example() {
  return (
    <div className="grid max-w-140 gap-3">
      <Alert tone="warning" title="儲存空間剩下 14%" action={<TextLink href="#storage">查看</TextLink>}>
        空間不足時，系統會先刪除最舊的備份。
      </Alert>
      <InlineNote>儲存後立即生效。</InlineNote>
    </div>
  );
}
