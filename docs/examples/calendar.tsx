import * as React from "react";
import { Calendar } from "@c-link/webui";

export default function Example() {
  const [day, setDay] = React.useState(new Date(2026, 11, 23));
  return <Calendar value={day} onValueChange={setDay} />;
}
