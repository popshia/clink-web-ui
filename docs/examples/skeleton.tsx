import { Skeleton, SkeletonGroup } from "@c-link/webui";

export default function Example() {
  return (
    <SkeletonGroup className="flex max-w-80 items-center gap-3">
      <Skeleton type="avatar" />
      <Skeleton />
    </SkeletonGroup>
  );
}
