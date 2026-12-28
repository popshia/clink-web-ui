import { HoverCard, TextLink } from "@c-link/webui";

export default function Example() {
  return (
    <p className="type-body-default text-text-primary">
      這份報表由{" "}
      <HoverCard
        trigger={<TextLink href="#members/2">陳怡君</TextLink>}
        title="陳怡君"
        description="負責每週報表和成員管理。"
        meta="2024 年 3 月加入"
      />{" "}
      建立。
    </p>
  );
}
