"use client"

import { Node } from "@/utils/types"
import axios from "axios"
import { useState, useEffect } from "react"
import { useDebounce } from "use-debounce"

interface Location {
  label: string
  lat: number
  lon: number
}

interface SearchProps {
  setRoute: (route: Node[] | null) => void
}

const Search = ({ setRoute }: SearchProps) => {
  const [start, setStart] = useState<Location | null>(null)
  const [dest, setDest] = useState<Location | null>(null)

  const [startInput, setStartInput] = useState("")
  const [destInput, setDestInput] = useState("")

  const [activeField, setActiveField] = useState<"start" | "dest" | null>(null)
  const [suggestions, setSuggestions] = useState<Location[]>([])

  const activeQuery = activeField === "start" ? startInput : destInput
  const [debouncedQuery] = useDebounce(activeQuery, 400)

  // fetch suggestions when debounced query changes
  // debounce to avoid too many api calls while typing
  useEffect(() => {
    const fetchLocations = async () => {
      if (debouncedQuery.length < 3) {
        setSuggestions([])
        return
      }

      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(debouncedQuery)}&lat=12.9141&lon=74.8560&limit=5`

      try {
        const { data } = await axios.get(url)
        const results = data.features.map((f: any) => ({
          label: `${f.properties.name || ""}${f.properties.city ? ", " + f.properties.city : ""}`,
          lat: f.geometry.coordinates[1],
          lon: f.geometry.coordinates[0],
        }))
        setSuggestions(results)
      } catch (err) {
        console.error("Search error:", err)
      }
    }

    fetchLocations()
  }, [debouncedQuery])

  const handleSelect = (item: Location) => {
    if (activeField === "start") {
      setStart(item)
      setStartInput(item.label)
    } else {
      setDest(item)
      setDestInput(item.label)
    }
    setSuggestions([])
    setActiveField(null)
  }

  const handleSubmit = async () => {
    if (!start || !dest) return

    try {
      const url = `/api/route/calculate?lat1=${start.lat}&lon1=${start.lon}&lat2=${dest.lat}&lon2=${dest.lon}`
      const response = await axios.get(url)

      if (response.status === 200 && response.data) {
        setRoute(response.data)
      } else {
        console.error("Failed to fetch route")
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <section className="bg-white text-black rounded-3xl w-80 shadow-xl overflow-visible relative">
      <h1 className="text-xl font-bold p-3 text-center text-neutral-700">
        Search Route
      </h1>
      <hr className="text-neutral-300" />

      {/* start location */}
      <div>
        <input
          type="text"
          placeholder="Start"
          value={startInput}
          onFocus={() => setActiveField("start")}
          onChange={(e) => setStartInput(e.target.value)}
          className="outline-none text-sm p-3 w-full"
        />
        {activeField === "start" && suggestions.length > 0 && (
          <SuggestionList items={suggestions} onSelect={handleSelect} />
        )}
      </div>

      <hr className="text-neutral-300" />

      {/* destination location */}
      <div>
        <input
          type="text"
          placeholder="Destination"
          value={destInput}
          onFocus={() => setActiveField("dest")}
          onChange={(e) => setDestInput(e.target.value)}
          className="outline-none text-sm p-3 w-full"
        />
        {activeField === "dest" && suggestions.length > 0 && (
          <SuggestionList items={suggestions} onSelect={handleSelect} />
        )}
      </div>

      <button
        onClick={handleSubmit}
        className="bg-neutral-800 text-white font-bold p-4 text-xl rounded-b-3xl w-full hover:bg-black transition-colors"
      >
        Search
      </button>
    </section>
  )
}

const SuggestionList = ({ items, onSelect }: any) => (
  <ul
    className={`z-1000 bg-white w-full border-t border-neutral-300  max-h-40 overflow-y-auto transition-opacity duration-200 ${
      items.length > 0 ? "visible mb-2" : "hidden"
    }`}
  >
    {items.map((item: any, idx: number) => (
      <li
        key={idx}
        onClick={() => onSelect(item)}
        className="p-2 text-xs hover:bg-neutral-100 cursor-pointer last:border-none transition-colors duration-200"
      >
        {item.label}
      </li>
    ))}
  </ul>
)

export default Search
