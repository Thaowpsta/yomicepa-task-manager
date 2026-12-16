import type { PropsWithChildren, ReactNode } from "react";
import { BrandMark } from "./BrandMark";

interface AuthLayoutProps extends PropsWithChildren {
  eyebrow: string;
  title: string;
  description: string;
  footer: ReactNode;
}

export const AuthLayout = ({ eyebrow, title, description, footer, children }: AuthLayoutProps) => (
  <main className="min-h-screen bg-paper text-ink">
    <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-moss px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-36 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-12 h-[20rem] w-[20rem] rounded-full border border-white/10" />
        <div className="absolute -bottom-36 -left-28 h-[30rem] w-[30rem] rounded-full bg-white/[0.04]" />
        <div className="relative z-10 [&_a]:text-white">
          <BrandMark variant="light" className="w-fit" />
        </div>
        <div className="relative z-10 max-w-xl pb-8">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.24em] text-white/60">Your day, made simple</p>
          <h2 className="font-display text-5xl leading-[1.12] tracking-tight xl:text-6xl">Plan it. Tick it. Done.</h2>
          <p className="mt-6 max-w-md text-base leading-7 text-white/70">Plan your priorities, tick off progress, and finish the day with confidence.</p>
          <div className="mt-12 flex items-center gap-3 text-sm text-white/70">
            <span className="flex -space-x-2" aria-hidden="true">
              <span className="h-8 w-8 rounded-full border-2 border-moss bg-[#d6b69b]" />
              <span className="h-8 w-8 rounded-full border-2 border-moss bg-[#b9c9b8]" />
              <span className="h-8 w-8 rounded-full border-2 border-moss bg-[#e6d5aa]" />
            </span>
            <span>Small steps count. Start with one.</span>
          </div>
        </div>
        <p className="relative z-10 text-xs text-white/45">© 2026 TickWise. Plan it. Tick it. Done.</p>
      </section>

      <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
        <div className="lg:hidden"><BrandMark variant="light" /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-moss">{eyebrow}</p>
          <h1 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-[2.75rem]">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-sm text-slate-500">{footer}</div>
        </div>
        <p className="text-center text-xs text-slate-400 lg:hidden">Plan it. Tick it. Done.</p>
      </section>
    </div>
  </main>
);