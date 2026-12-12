import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { categories } from "@/lib/categories";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

// Old address, kept so bookmarks and links still work.
// It sends people to that drink type on the main menu.
async function GoToMenu({ params }: Props): Promise<null> {
  const { category: slug } = await params;
  if (!categories.some((c) => c.slug === slug)) notFound();
  redirect(`/drinks#${slug}`);
  return null;
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <GoToMenu params={params} />
    </Suspense>
  );
}