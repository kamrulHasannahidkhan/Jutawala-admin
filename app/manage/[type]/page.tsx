import { notFound } from "next/navigation";
import Manager from "@/components/Manager";

const config: Record<string, string[]> = {
  products: ["title", "price", "oldPrice", "category", "label", "sizes", "description", "image"],
  departments: ["title", "link", "image"],
  content: ["heroTitle", "heroText", "phone", "address", "heroImage"],
};

export default async function Page({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!config[type]) notFound();
  return <Manager key={type} type={type} fields={config[type]} />;
}
