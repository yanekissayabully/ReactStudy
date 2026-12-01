import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { text } from "@/lib/i18n";

/** Nested layout: breadcrumbs shared by the section's pages. */
export default function SectionLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Breadcrumbs root="/ghosts" rootLabel={text("Catalog", "Картотека")} />
      {children}
    </>
  );
}
