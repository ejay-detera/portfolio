"use client";

import { motion } from "motion/react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import About from "./components/About";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Certificates from "./components/Certificates";
import Footer from "./components/Footer";
import { ResumeProvider } from "./components/ResumeDrawer";

export default function Home() {
  return (
    <ResumeProvider>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)] lg:pl-[68px]"
      >
        <Navbar />

        <main className="flex-grow">
          <Hero />
          <Projects />
          <About />
          <Skills />
          <Experience />
          <Certificates />
        </main>

        <Footer />
      </motion.div>
    </ResumeProvider>
  );
}
