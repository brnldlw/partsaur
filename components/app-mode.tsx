import { cn } from "@/lib/utils";

/** Hidden when running inside the phone app (see lib/app-mode.ts). */
export function AppHide({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("app-hide", className)}>{children}</div>;
}

/** Only shown inside the phone app. Plain text, no link (store rules). */
export function ManagePlanNote({ className }: { className?: string }) {
  return (
    <p className={cn("app-only rounded-lg border-2 p-4 text-center font-semibold", className)}>
      Manage your plan at partsaur.com
    </p>
  );
}
