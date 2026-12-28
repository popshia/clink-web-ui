import { BarChart } from "@c-link/webui";

export default function Example() {
  return (
    <BarChart
      title="每季訂單"
      labels={["第一季", "第二季", "第三季", "第四季"]}
      series={[
        { name: "線上", values: [320, 380, 410, 520] },
        { name: "門市", values: [210, 190, 230, 260] },
      ]}
    />
  );
}
