import ImportSource from "../components/ImportSource";
import SourceManager from "../components/SourceManager";
import Shadow from "../components/Shadow";
import Diff from "../components/Diff";

export default function Home() {
  return (
    <div>
      <ImportSource />
      <SourceManager />
      <Shadow />
      <Diff />
    </div>
  )
}