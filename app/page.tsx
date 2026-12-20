import Link from "next/link";
import { ArrowUpRight, Layers3 } from "lucide-react";
import { Card } from "@repo/ui";

export default function HomePage() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <Card className="w-full max-w-md p-7 sm:p-9">
        <div className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span className="brand-mark"><Layers3 size={19} /></span>
          Estate UI
        </div>
        <h1 className="mt-8 text-2xl font-semibold tracking-tight">Component library</h1>
        <p className="mt-2 text-sm leading-relaxed text-ui-muted">
          Explore reusable controls, tables, forms and real estate examples.
        </p>
        <Link
          href="/ui"
          className="mt-6 inline-flex items-center gap-3 rounded-xl bg-ui-primary-gradient px-4 py-2.5 text-sm font-medium text-ui-primary-foreground shadow-md"
        >
          Open library <ArrowUpRight size={16} />
        </Link>
      </Card>
    </main>
  );
}
