import { Suspense } from "react";
import TutorView from "@/components/TutorView";

export default function TutorPage() {
  return (
    <Suspense fallback={<div className="spinner" />}>
      <TutorView />
    </Suspense>
  );
}
