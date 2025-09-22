'use client'
import ImportSource from "../components/ImportSource";
import SourceManager from "../components/SourceManager";
import Shadow from "../components/Shadow";
import Diff from "../components/Diff";
import { useState } from "react";



export default function Home() {
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto mt-10">
      <ImportSource />
      <SourceManager selectedId={selectedSource} onSelect={(id) => setSelectedSource(id)} />
      <Shadow selectedSourceId={selectedSource} />
      <Diff />
    </div>
  )
}