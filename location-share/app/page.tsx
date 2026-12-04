import type { Metadata } from "next";
import { SenderHome } from "@/components/SenderHome";

export const metadata: Metadata = {
  title: "Ask for a location",
};

export default function HomePage() {
  return <SenderHome />;
}
