import { Combobox, Field } from "@c-link/webui";

const cities = ["台北", "新北", "桃園", "新竹", "台中", "嘉義", "台南", "高雄", "宜蘭", "花蓮"];

export default function Example() {
  return (
    <Field label="城市" className="max-w-80">
      <Combobox placeholder="搜尋城市" options={cities.map((city) => ({ value: city, label: city }))} />
    </Field>
  );
}
