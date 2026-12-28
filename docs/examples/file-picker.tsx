import * as React from "react";
import { Field, FilePicker } from "@c-link/webui";
import { FileSpreadsheet } from "@c-link/webui/icons";

export default function Example() {
  const [file, setFile] = React.useState<File | null>(null);
  const [error, setError] = React.useState<string>();
  return (
    <Field label="名單檔案" error={error} className="max-w-108">
      <FilePicker
        accept=".pdf,.csv"
        hint="PDF 或 CSV，每個檔案 20 MB 以內"
        icon={<FileSpreadsheet />}
        file={file}
        onFileSelect={(next) => {
          setError(undefined);
          setFile(next);
        }}
        onFileReject={() => setError("只接受 PDF 或 CSV")}
      />
    </Field>
  );
}
