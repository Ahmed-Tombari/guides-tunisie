import { notFound } from "next/navigation";
import EntityForm from "@/components/EntityForm";
import { SCHEMAS } from "@/lib/adminSchemas";

export default function EditPage({ params }: { params: { kind: string; id: string } }) {
  const schema = SCHEMAS[params.kind];
  if (!schema) notFound();
  return <EntityForm kind={params.kind} id={schema.single ? "profile" : params.id} schema={schema} />;
}
