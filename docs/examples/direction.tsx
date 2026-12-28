import { Breadcrumb, Field, Input, WebUIProvider } from "@c-link/webui";
import { Search } from "@c-link/webui/icons";

// In your app, put dir="rtl" on <html>, and wrap everything in one WebUIProvider.
export default function Example() {
  return (
    <WebUIProvider direction="rtl" locale="en">
      <div dir="rtl" lang="ar" className="flex max-w-120 flex-col gap-5">
        <Breadcrumb items={[{ label: "الرئيسية", href: "#home" }, { label: "الأعضاء", href: "#members" }, { label: "ليلى" }]} />
        <Input icon={<Search />} aria-label="بحث" placeholder="بحث عن عضو" />
        <Field label="الاسم" required>
          <Input />
        </Field>
      </div>
    </WebUIProvider>
  );
}
