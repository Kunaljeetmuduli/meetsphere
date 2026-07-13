import { ArrowLeftRight, CheckCheck } from "lucide-react";
import { motion as Motion, useReducedMotion } from "motion/react";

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
    <main className="h-svh overflow-hidden bg-sidebar lg:p-4">
      <div className="mx-auto grid h-full w-full max-w-[1180px] overflow-hidden bg-card shadow-lift lg:max-h-[760px] lg:grid-cols-[minmax(380px,0.78fr)_minmax(500px,1fr)] lg:rounded-lg">
        <aside className="relative h-[126px] overflow-hidden bg-sidebar px-4 py-3 text-sidebar-foreground lg:h-auto lg:px-9 lg:py-8">
          <div className="relative z-10 flex items-center justify-between">
            <BrandLogo inverse />
            <span className="hidden rounded-full bg-lime/15 px-3 py-1 text-xs font-bold text-lime lg:inline">Private by design</span>
          </div>

          <div className="hidden h-[calc(100%-56px)] flex-col justify-center lg:flex">
            <Motion.div {...enter(0.04)}>
              <p className="text-xs font-bold uppercase text-sidebar-muted">A conversation, not a course</p>
              <h2 className="mt-3 max-w-sm font-display text-[34px] font-bold leading-[1.05]">Meet someone. Switch languages. Keep talking.</h2>
            </Motion.div>

            <Motion.div className="mt-7 flex items-end gap-4" {...enter(0.1)}>
              <img src="/auth-conversation.webp" alt="Friends practicing together around a table" className="h-[min(24vh,220px)] min-h-[150px] w-[210px] rounded-lg object-cover shadow-lift" />
              <div className="min-w-0 flex-1 pb-2">
                <div className="rounded-lg rounded-bl-sm bg-card px-3.5 py-3 text-sm font-semibold text-foreground shadow-sm">How would you say “I’m free this weekend”?</div>
                <div className="ml-6 mt-2 rounded-lg rounded-br-sm bg-cobalt px-3.5 py-3 text-sm font-semibold text-cobalt-foreground shadow-sm">Estoy libre este fin de semana.</div>
              </div>
            </Motion.div>

            <Motion.div className="mt-5" {...enter(0.16)}>
              <div className="flex items-center gap-3 text-xs font-bold text-sidebar-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-accent px-3 py-1.5"><span className="size-2 rounded-full bg-lime" />Hindi</span>
                <ArrowLeftRight className="size-4" />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-accent px-3 py-1.5"><span className="size-2 rounded-full bg-violet" />English</span>
              </div>
              <p className="mt-5 max-w-sm text-sm leading-6 text-sidebar-muted">“{quote}”</p>
              <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-lime"><CheckCheck className="size-4" /> Real practice with real people</p>
            </Motion.div>
          </div>

          <Motion.div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 lg:hidden" {...enter(0.06)}>
            <div className="max-w-[58%] rounded-lg rounded-bl-sm bg-card px-3 py-2 text-xs font-bold text-foreground shadow-sm">Ready to practise?</div>
            <div className="max-w-[58%] rounded-lg rounded-br-sm bg-cobalt px-3 py-2 text-right text-xs font-bold text-cobalt-foreground shadow-sm">Let’s start talking.</div>
          </Motion.div>
        </aside>

        <section className="relative min-h-0 overflow-y-auto bg-card px-5 sm:px-10 lg:px-14">
          <div className="sticky top-0 z-10 flex h-14 items-center justify-end bg-card lg:h-16"><ThemeToggle /></div>
          <MotionPage className="mx-auto flex w-full max-w-[430px] items-center pb-8 lg:min-h-[calc(100%-112px)] lg:pb-6">
            {children}
          </MotionPage>
          <div className="mx-auto hidden h-12 max-w-[430px] items-center justify-between border-t text-[11px] font-semibold text-muted-foreground lg:flex">
            <span>One-to-one language exchange</span><span>MeetSphere</span>
          </div>
        </section>
      </div>
    </main>
  );
};

export default AuthLayout;
