import Link from "next/link";

const REASON_MESSAGES: Record<string, string> = {
  unauthenticated: "You need to sign in to view that page.",
};

export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const message =
    (reason && REASON_MESSAGES[reason]) ||
    "You're not authorized to view that page.";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-semibold">Access denied</h1>
      <p className="text-neutral-600 dark:text-neutral-400">{message}</p>
      <Link
        href="/"
        className="rounded-md bg-neutral-900 px-4 py-2 text-white hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
      >
        Back to login
      </Link>
    </main>
  );
}
