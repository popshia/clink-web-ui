import * as React from "react";
import { Pagination } from "@c-link/webui";

export default function Example() {
  const [page, setPage] = React.useState(1);
  return <Pagination page={page} onPageChange={setPage} pageSize={20} total={1284} />;
}
