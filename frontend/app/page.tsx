'use client'
import ImportSource from "../components/ImportSource";
import SourceManager from "../components/SourceManager";
import Shadow from "../components/Shadow";
import Diff from "../components/Diff";
import { useState } from "react";



export default function Home() {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto mt-10">
      <ImportSource />
      <SourceManager selectedId={selectedMaterialId} onSelect={(id) => setSelectedMaterialId(id)} />
      <Shadow selectedSourceId={selectedMaterialId} />
      <Diff />
    </div>
  )
}