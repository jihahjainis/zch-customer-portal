import { redirect } from "next/navigation";
import { auth } from "@/auth";
import SignInButton from "@/components/SignInButton";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/users");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-semibold">Zurich Customer Portal</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Sign in to view your account.
        </p>
      </div>
      <SignInButton />
    </main>
  );
}
