declare module "virtual:props" {
  const props: import("./props.js").AllProps;
  export default props;
}

declare module "*.mdx" {
  const page: () => import("react").ReactNode;
  export default page;
}
