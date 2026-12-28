declare module "virtual:props" {
  const props: import("./props.js").AllProps;
  export default props;
}

declare module "virtual:story-code" {
  const code: Record<string, string | undefined>;
  export default code;
}

declare module "*.mdx" {
  const page: () => import("react").ReactNode;
  export default page;
}
