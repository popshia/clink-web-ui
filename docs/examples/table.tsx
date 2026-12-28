import {
  Status,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@c-link/webui";

const people = [
  { name: "王小明", email: "ming@example.com", active: true },
  { name: "陳怡君", email: "yi@example.com", active: true },
  { name: "林志豪", email: "hao@example.com", active: false },
];

export default function Example() {
  return (
    <Table aria-label="成員">
      <TableHeader>
        <TableRow>
          <TableHead>姓名</TableHead>
          <TableHead>電子郵件</TableHead>
          <TableHead>狀態</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {people.map((person) => (
          <TableRow key={person.email}>
            <TableCell className="type-body-default-strong">{person.name}</TableCell>
            <TableCell className="text-text-secondary">{person.email}</TableCell>
            <TableCell>
              <Status type={person.active ? "online" : "disabled"}>{person.active ? "啟用中" : "已停用"}</Status>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
