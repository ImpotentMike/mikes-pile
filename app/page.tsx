import { LibraryClient } from "@/components/library-client";

// The root layout's title.template only applies to child segments,
// so the home page spells out the full title.
export const metadata = {
  title: "Library · Mi Pile",
};

export default function Home() {
  return <LibraryClient />;
}
