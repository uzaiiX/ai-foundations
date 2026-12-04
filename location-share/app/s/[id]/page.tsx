import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SharePanel } from "@/components/SharePanel";
import { isValidId } from "@/lib/id";

export const metadata: Metadata = {
  title: "Share your location",
  description: "Nothing is sent unless you tap Allow in the browser prompt.",
  openGraph: {
    title: "Share your location",
    description: "You choose whether to share. Nothing is sent unless you tap Allow.",
  },
};

export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidId(id)) {
    notFound();
  }
  return <SharePanel id={id} />;
}
