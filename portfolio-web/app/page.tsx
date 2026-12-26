"use client";

import { motion } from "motion/react";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import About from "./components/About";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Certificates from "./components/Certificates";
import Footer from "./components/Footer";
import Grainient from "./components/Grainient";
import { ResumeProvider } from "./components/ResumeDrawer";

export default function Home() {
  return (
    <ResumeProvider>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]"
      >
        {/* Shared Fixed WebGL2 Grainient Backdrop across solid-brown sections */}
        <div className="pointer-events-none fixed inset-0 z-0">
          <Grainient
            colors={["#171615", "#1e1712", "#2c1f16", "#402819", "#59331d"]}
            angle={55}
            flow={0.8}
            silk={0.35}
            speed={0.85}
            grainAmount={0.08}
            grainSize={1.2}
            grainAnimated
            interactive
            stir={0.75}
            clickSwirl
          />
        </div>

        <Navbar />


        <Link

          href="/3d"

          className="fixed bottom-4 right-4 z-40 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--bg)]"

        >

          Enter 3D

        </Link>

        <main className="relative z-10 flex-grow">
          <Hero />
          <About />
          <Projects />
          <Skills />
          <Experience />
          <Certificates />
        </main>

        <Footer />
      </motion.div>
    </ResumeProvider>
  );
}
