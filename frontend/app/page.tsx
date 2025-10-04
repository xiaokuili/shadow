'use client'
import LoadVedio from "../components/ImportSource";
import MaterialManager from "../components/SourceManager";
import Shadow from "../components/Shadow";
import { useState } from "react";



export default function Home() {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 max-w-7xl mx-auto mt-10">
      <LoadVedio />
      <MaterialManager selectedId={selectedMaterialId} onSelect={(id) => setSelectedMaterialId(id)} />
      <Shadow selectedSourceId={selectedMaterialId} />
    </div>
  )
}