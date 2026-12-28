import { AspectRatio } from "@c-link/webui";

export default function Example() {
  return (
    <div className="max-w-80">
      <AspectRatio ratio="16:9">
        {/* Your picture or video goes here. */}
        <div className="flex size-full items-center justify-center bg-bg-pressed type-caption text-text-primary">16:9</div>
      </AspectRatio>
    </div>
  );
}
