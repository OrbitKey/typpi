import { Suspense } from "react";
import { notFound } from "next/navigation";

import { ReviewPlayer } from "@/components/lesson/review-player";
import { getSectionReview } from "@/lib/lesson-content";

/** Friends is the only section with a review file. */
export function generateStaticParams() {
  return [{ section: "1" }];
}

export default function SectionReviewPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <ReviewFromParams params={params} />
    </Suspense>
  );
}

async function ReviewFromParams({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const review = getSectionReview(Number(section));
  if (!review) notFound();
  return <ReviewPlayer review={review} />;
}
