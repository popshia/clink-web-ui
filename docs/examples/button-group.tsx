import { ButtonGroup, ButtonGroupItem } from "@c-link/webui";
import { ChevronDown } from "@c-link/webui/icons";

export default function Example() {
  return (
    <ButtonGroup aria-label="匯出">
      <ButtonGroupItem>匯出 CSV</ButtonGroupItem>
      <ButtonGroupItem label="其他格式">
        <ChevronDown />
      </ButtonGroupItem>
    </ButtonGroup>
  );
}
