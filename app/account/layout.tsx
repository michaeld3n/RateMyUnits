import type { ReactNode } from "react";

// Private account pages: useful to signed-in students, not to search engines.
export const metadata = { title: "My account", robots: { index: false, follow: true } };

export default function AccountLayout({ children }: { children: ReactNode }) {
  return children;
}
