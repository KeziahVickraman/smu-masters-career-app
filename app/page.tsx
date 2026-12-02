import { FeatureCard } from "@/components/layout/feature-card";
import { HowToUse } from "@/components/layout/how-to-use";
import { NextSteps } from "@/components/layout/next-steps";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { APP_FEATURES } from "@/lib/features";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero — SMU navy band with the angled gold panel from smu.edu.sg */}
        <section className="relative mt-16 overflow-hidden bg-primary text-white">
          <div
            aria-hidden="true"
            className="slant-left absolute inset-y-0 right-0 hidden w-[34%] bg-gold md:block"
          />
          <div
            aria-hidden="true"
            className="slant-left absolute inset-y-0 right-0 hidden w-[17%] bg-gold-dark md:block"
          />
          <div className="relative mx-auto max-w-[1200px] px-6 py-14 md:px-12 md:py-20">
            <div className="animate-fade-up md:max-w-[62%]">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-gold-light">
                For SMU Masters students
              </p>
              <h1 className="mt-3 font-display text-[2.5rem] font-semibold leading-[1.05] md:text-[3.5rem]">
                The career tool that actually respects your intelligence.
              </h1>
              <p className="mt-5 max-w-xl text-[1.0625rem] leading-7 text-white/85">
                The job market doesn&apos;t wait. Neither should your prep. Built for
                SMU Masters by SMU Masters students.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/profile" variant="gold" size="hero">
                  Set up your profile <span aria-hidden="true">»</span>
                </Button>
                <Button href="/github" variant="inverse" size="hero">
                  Explore GitHub repos
                </Button>
              </div>
            </div>
          </div>
        </section>

        <div className="app-shell pt-10">
          {/* How to use — collapsible, sits right below the hero */}
          <div className="animate-fade-up" style={{ animationDelay: "50ms" }}>
            <HowToUse />
          </div>

          <section className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {APP_FEATURES.map((feature, index) => (
              <FeatureCard
                key={feature.slug}
                feature={feature}
                style={{ animationDelay: `${index * 50}ms` }}
              />
            ))}
          </section>

          <NextSteps />
        </div>
      </main>
    </>
  );
}
