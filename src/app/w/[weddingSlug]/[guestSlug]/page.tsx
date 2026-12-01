import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationView } from "@/components/invitation/InvitationView";
import { toLocale } from "@/lib/i18n";
import { loadInvitation, recordGuestOpen } from "@/lib/data/invitation";

interface InvitationPageProps {
  params: Promise<{ weddingSlug: string; guestSlug: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export async function generateMetadata({
  params,
}: InvitationPageProps): Promise<Metadata> {
  const { weddingSlug, guestSlug } = await params;
  // Deduped with the page by React `cache`, so the shared link preview and the
  // invitation itself only load the wedding once per request.
  const invitation = await loadInvitation(weddingSlug, guestSlug);
  const robots = { index: false, follow: false, nocache: true } as const;

  if (!invitation) {
    return { title: "Invitation", robots };
  }

  const { wedding } = invitation;
  const couple = wedding.coupleName.en;
  const title = `${couple} — Wedding Invitation`;
  const description =
    wedding.personalMessage?.en ||
    "You are warmly invited to celebrate with us.";
  const image = wedding.openingImage;

  return {
    title,
    description,
    robots,
    openGraph: {
      title,
      description,
      type: "website",
      images: image ? [{ url: image, alt: couple }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function InvitationPage({
  params,
  searchParams,
}: InvitationPageProps) {
  const { weddingSlug, guestSlug } = await params;
  const { lang } = await searchParams;

  const invitation = await loadInvitation(weddingSlug, guestSlug);
  if (!invitation) notFound();

  void recordGuestOpen(weddingSlug, guestSlug).catch(() => {
    /* tracking is best-effort */
  });

  const locale = toLocale(
    lang ?? invitation.guest.lang,
    toLocale(invitation.wedding.defaultLang),
  );

  return <InvitationView invitation={invitation} locale={locale} />;
}
