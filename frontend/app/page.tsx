import ImportSource from "../components/ImportSource";
import SourceManager from "../components/SourceManager";
import Shadow from "../components/Shadow";
import Diff from "../components/Diff";

export default function Home() {
  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto mt-10">
      <ImportSource />
      <SourceManager />
      <Shadow />
      <Diff />
    </div>
  )
}