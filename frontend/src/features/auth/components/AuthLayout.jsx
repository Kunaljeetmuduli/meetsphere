import { ArrowLeftRight, CheckCheck } from "lucide-react";
import { motion as Motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";

import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";
import MotionPage from "@/components/motion/MotionPage";

const AuthLayout = ({ children, quote = "A good conversation turns study into something you remember." }) => {
  const reduceMotion = useReducedMotion();
  const enter = (delay = 0) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0 : 0.28, delay: reduceMotion ? 0 : delay, ease: [0.16, 1, 0.3, 1] },
  });

  return (
    <main className="min-h-svh bg-card lg:grid lg:h-svh lg:grid-cols-[minmax(500px,48%)_minmax(520px,52%)] lg:overflow-hidden">
      <aside className="relative h-[168px] overflow-hidden bg-auth-stage text-auth-stage-foreground lg:h-svh">
        <div className="mx-auto flex h-full w-full max-w-[720px] flex-col px-5 py-4 sm:px-8 lg:px-12 lg:py-8 xl:px-14 xl:py-10">
          <div className="relative z-10 flex shrink-0 items-center justify-between">
            <BrandLogo />
            <span className="hidden rounded-full bg-lime/30 px-3 py-1 text-xs font-bold text-foreground lg:inline">Private 1:1 practice</span>
          </div>

          <div className="hidden min-h-0 flex-1 flex-col justify-center lg:flex">
            <Motion.div {...enter(0.04)}>
              <p className="text-xs font-bold uppercase text-foreground/70">A conversation, not a course</p>
              <h2 className="mt-3 max-w-[560px] font-display text-4xl font-bold leading-[1.08] 2xl:text-[44px]">
                Meet someone. Switch languages. Keep talking.
              </h2>
            </Motion.div>

            <Motion.div className="mt-7 grid min-h-0 grid-cols-[minmax(230px,1.05fr)_minmax(220px,0.95fr)] items-center gap-5" {...enter(0.1)}>
              <img
                src="/auth-conversation.webp"
                alt="Friends practicing together around a table"
                className="h-[min(28vh,280px)] min-h-[210px] w-full rounded-lg object-cover shadow-lift"
              />
              <div className="min-w-0">
                <div className="rounded-lg rounded-bl-sm bg-card px-4 py-3.5 text-sm font-semibold leading-5 text-foreground shadow-sm">
                  How would you say "I&apos;m free this weekend"?
                </div>
                <div className="ml-5 mt-2 rounded-lg rounded-br-sm bg-cobalt px-4 py-3.5 text-sm font-semibold leading-5 text-cobalt-foreground shadow-sm">
                  Estoy libre este fin de semana.
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs font-bold text-foreground/75">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-card/75 px-3 py-1.5"><span className="size-2 rounded-full bg-lime" />Hindi</span>
                  <ArrowLeftRight className="size-4 shrink-0" />
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-card/75 px-3 py-1.5"><span className="size-2 rounded-full bg-violet" />English</span>
                </div>
              </div>
            </Motion.div>

            <Motion.div className="mt-6 border-t border-foreground/10 pt-5" {...enter(0.16)}>
              <p className="max-w-lg text-sm leading-6 text-foreground/75">&ldquo;{quote}&rdquo;</p>
              <p className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-foreground"><CheckCheck className="size-4 text-primary" />Real practice with real people</p>
            </Motion.div>
          </div>

          <Motion.div className="mt-auto grid grid-cols-[1fr_auto_1fr] items-end gap-2 lg:hidden" {...enter(0.06)}>
            <div className="rounded-lg rounded-bl-sm bg-card px-3 py-2 text-xs font-bold text-foreground shadow-sm">Ready to practise?</div>
            <ArrowLeftRight className="mb-2 size-4 text-foreground/60" />
            <div className="rounded-lg rounded-br-sm bg-cobalt px-3 py-2 text-right text-xs font-bold text-cobalt-foreground shadow-sm">Let&apos;s start talking.</div>
          </Motion.div>
        </div>
      </aside>

      <section className="min-h-[calc(100svh-168px)] bg-card lg:h-svh lg:min-h-0 lg:overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-[560px] flex-col px-5 sm:px-10 lg:px-14 xl:px-16">
          <div className="flex h-16 shrink-0 items-center justify-end gap-1 lg:h-20">
            <nav className="mr-2 hidden items-center gap-1 sm:flex" aria-label="Authentication links">
              <Link to="/terms" className="rounded-md px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Terms</Link>
              <Link to="/privacy" className="rounded-md px-2.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Privacy</Link>
            </nav>
            <ThemeToggle />
          </div>
          <MotionPage className="flex min-h-0 flex-1 items-center py-5 lg:py-8">
            <div className="mx-auto w-full max-w-[430px]">{children}</div>
          </MotionPage>
          <div className="flex h-14 shrink-0 items-center justify-between border-t text-[11px] font-semibold text-muted-foreground">
            <span>&copy; 2026 MeetSphere</span>
            <span className="flex items-center gap-3 sm:hidden"><Link to="/terms" className="hover:text-foreground">Terms</Link><Link to="/privacy" className="hover:text-foreground">Privacy</Link></span>
            <span className="hidden sm:inline">One-to-one language exchange</span>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AuthLayout;
