import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Sign in" };

const messages: Record<string, string> = {
  unconfigured: "Supabase is not configured. Add the environment variables described in the README.",
  unauthenticated: "Please sign in to continue.",
  forbidden: "This account is not authorized to access the dashboard.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div aria-hidden className="grid-bg absolute inset-0" />
      <div aria-hidden className="absolute -top-32 left-1/2 size-[480px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />
      <div className="panel relative w-full max-w-sm p-8">
        <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent-2 font-mono text-xs text-white">
          MKJ
        </span>
        <h1 className="mt-6 text-2xl font-semibold">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">Private dashboard. There is no public registration.</p>
        {error && messages[error] && (
          <p role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            {messages[error]}
          </p>
        )}
        <LoginForm />
      </div>
    </main>
  );
}
