import SavesPage from "@/components/nightdesk/SavesPage";

export const metadata = { title: "Saved resources", robots: { index: false } };

export default function SavedResourcesPage() {
  return <SavesPage kind="resources" />;
}
