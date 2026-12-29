import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "MK GYM | My Life. My Style.",
  description: "MK GYM membership, fitness services and member portal."
};
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
