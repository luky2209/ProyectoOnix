import type { PropsWithChildren } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CarritoPanel } from "./CarritoPanel";
import { CookieBanner } from "../common/CookieBanner";
import { StagingNoindex } from "../common/StagingNoindex";
import { StagingBanner } from "../common/StagingBanner";

/*
 * LazyMotion + componentes "m": solo se incluye el motor de animacion basico (sin
 * animaciones de layout). reducedMotion="user" respeta "reducir movimiento".
 */
export function Layout({ children }: PropsWithChildren) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-dvh flex-col bg-bg-primary text-text-primary">
          <StagingNoindex />
          <StagingBanner />
          <Header />
          <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
          <CarritoPanel />
          <CookieBanner />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
