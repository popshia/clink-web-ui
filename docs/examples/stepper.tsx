import * as React from "react";
import { Button, Stepper } from "@c-link/webui";

const steps = [{ label: "基本資料" }, { label: "權限" }, { label: "確認" }];

export default function Example() {
  const [step, setStep] = React.useState(1);
  return (
    <div className="flex max-w-160 flex-col items-start gap-6">
      <Stepper aria-label="新增人員" steps={steps} current={step} onStepClick={setStep} />
      <Button disabled={step === steps.length} onClick={() => setStep(step + 1)}>
        下一步
      </Button>
    </div>
  );
}
