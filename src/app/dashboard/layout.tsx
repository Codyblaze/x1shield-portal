import Link from "next/link";
import { LayoutDashboard, Settings, ShieldCheck } from "lucide-react";

import { auth, signOut } from "@/auth";
import { requireUser } from "@/lib/session";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const session = await auth();

  return (
    <div className="grid min-h-screen grid-cols-[260px_1fr]">
      <aside className="flex flex-col border-r border-border bg-card/40 p-5">
        <div className="mb-8 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <ShieldCheck className="size-5" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            X1 Shield
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-4 border-t border-border pt-4">
          <p className="truncate text-sm font-medium">
            {user.name ?? "Developer"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {session?.user?.email}
          </p>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="mt-2 w-full justify-start px-2 text-muted-foreground"
            >
              Sign out
            </Button>
          </form>
        </div>
      </aside>

      <main className="overflow-y-auto p-8">{children}</main>
    </div>
  );
}
