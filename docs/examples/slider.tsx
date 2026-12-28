import { Slider } from "@c-link/webui";

export default function Example() {
  return (
    <Slider
      className="max-w-80"
      label="音量"
      defaultValue={40}
      min={0}
      max={100}
      onValueCommitted={(value) => console.log("save", value)}
    />
  );
}
