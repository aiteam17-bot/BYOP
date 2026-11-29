import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import { Shell } from "@/components/proto/shell";
import { TripProvider } from "@/lib/proto/store";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument-serif", display: "swap" });

export const metadata = {
  title: "Plan together, travel together, settle up",
  description: "Group trip planner prototype: decide, shape, book, travel and settle up together.",
};

export default function ProtoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.variable} ${serif.variable} flex-1`}>
      <TripProvider>
        <Shell>{children}</Shell>
      </TripProvider>
    </div>
  );
}
