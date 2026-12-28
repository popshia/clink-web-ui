import * as React from "react";
import { Attachment, PromptInput, toast } from "@c-link/webui";

export default function Example() {
  const [files, setFiles] = React.useState<File[]>([]);
  return (
    <PromptInput
      className="max-w-140"
      onSend={(text) => {
        toast.success(`已送出「${text}」`);
        setFiles([]);
      }}
      onFilesAdd={(added) => setFiles((now) => [...now, ...added])}
      files={files.map((file, index) => (
        <Attachment
          key={index}
          className="w-64"
          name={file.name}
          size={file.size}
          onRemove={() => setFiles((now) => now.filter((other) => other !== file))}
        />
      ))}
    />
  );
}
