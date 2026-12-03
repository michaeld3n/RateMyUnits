import SavesPage from "@/components/nightdesk/SavesPage";

export const metadata = { title: "Saved units", robots: { index: false } };

export default function SavedUnits() {
  return <SavesPage kind="units" />;
}
