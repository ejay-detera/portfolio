import type { Metadata } from "next";
import DeskScene from "./DeskScene";

export const metadata: Metadata = {
  title: "E-jay P. Detera — 3D Desk",
};

export default function Page() {
  return <DeskScene />;
}
