import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WatchPanel } from "@/components/WatchPanel";
import { isValidId } from "@/lib/id";

export const metadata: Metadata = {
  title: "Shared location",
};

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidId(id)) {
    notFound();
  }

  return (
    <main className="wrap">
      <p className="eyebrow">Private</p>
      <h1>Shared location</h1>
      <p className="lede">This page updates when the person who has the share link taps Allow.</p>
      <section className="card">
        <WatchPanel id={id} />
      </section>
    </main>
  );
}
