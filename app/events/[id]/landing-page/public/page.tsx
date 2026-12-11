import PublicLandingPageClient from "./PublicLandingPageClient";

export default async function PublicLandingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PublicLandingPageClient eventName={decodeURIComponent(id)} />;
}
