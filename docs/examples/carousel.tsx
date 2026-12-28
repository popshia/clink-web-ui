import { Carousel } from "@c-link/webui";

export default function Example() {
  return (
    <Carousel aria-label="產品照片" className="max-w-120">
      {["正面", "側面", "背面"].map((side) => (
        // Your picture goes here.
        <div key={side} className="flex h-45 items-center justify-center bg-accent-subtle type-caption text-text-primary">
          {side}
        </div>
      ))}
    </Carousel>
  );
}
