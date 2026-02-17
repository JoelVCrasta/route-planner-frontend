"use client"

import dynamic from "next/dynamic"

const page = () => {
  const MapBox = dynamic(() => import("@/components/MapBox"), { ssr: false })

  return (
    <main className="h-screen">
      <MapBox />
    </main>
  )
}

export default page
