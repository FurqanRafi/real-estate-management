import { Suspense } from "react";
import { UiShowcase } from "@/components/playground/UiShowcase";

export default function UiPlaygroundPage() {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-ui-bg" />}>
      <UiShowcase />
    </Suspense>
  );
}
