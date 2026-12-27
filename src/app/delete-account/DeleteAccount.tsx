"use client";

import LegalPage, { LegalSection } from "@/components/LegalPage";
import { Database, UserX } from "lucide-react";

const sections: LegalSection[] = [
  { title: "deletePageSteps", icon: UserX, items: "deletePageStepList" },
  { title: "deletePageData", icon: Database, items: "deletePageDataList" },
];

export default function DeleteAccount({ lang }: Readonly<{ lang: "en" | "hi" }>) {
  return (
    <LegalPage
      eyebrow="Sanatan AI"
      title="deletePageTitle"
      intro="deletePageIntro"
      sections={sections}
      action="deletePageAction"
      url="/delete-account"
      t={lang}
    />
  );
}
