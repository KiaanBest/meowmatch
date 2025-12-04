"use client"

import { useState } from "react"
import { CatCard } from "@/components/cat-card"
import { BottomNav } from "@/components/bottom-nav"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

interface Cat {
  id: string
  name: string
  age: number
  bio: string
  primary_photo_url: string
  personality_tags: string[]
  breed: string
  location: string
  shelter_name: string
}

interface DiscoverClientProps {
  cats: Cat[]
  userId: string
}

export function DiscoverClient({ cats: initialCats, userId }: DiscoverClientProps) {
  const [cats, setCats] = useState(initialCats)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleSwipe = async (direction: "left" | "right") => {
    if (currentIndex >= cats.length) return

    const currentCat = cats[currentIndex]
    setIsLoading(true)

    try {
      const { error } = await supabase.from("swipes").insert({
        user_id: userId,
        cat_id: currentCat.id,
        direction,
      })

      if (error) {
        console.error("[v0] Error saving swipe:", error)
      }

      setCurrentIndex((prev) => prev + 1)
    } catch (error) {
      console.error("[v0] Error in handleSwipe:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRefresh = () => {
    router.refresh()
    setCurrentIndex(0)
  }

  if (cats.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 p-6 pb-24">
        <div className="text-center space-y-4">
          <div className="text-8xl mb-4">😿</div>
          <h2 className="text-3xl font-bold text-gray-800">No More Cats</h2>
          <p className="text-gray-600 text-lg">You've seen all available cats. Check back later!</p>
          <Button onClick={handleRefresh} className="mt-6 bg-pink-500 hover:bg-pink-600 text-white">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
        <BottomNav />
      </div>
    )
  }

  if (currentIndex >= cats.length) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 p-6 pb-24">
        <div className="text-center space-y-4">
          <div className="text-8xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold text-gray-800">That's All for Now!</h2>
          <p className="text-gray-600 text-lg">You've viewed all the cats. Check your favorites!</p>
          <Button onClick={handleRefresh} className="mt-6 bg-pink-500 hover:bg-pink-600 text-white">
            <RefreshCw className="mr-2 h-4 w-4" />
            See More Cats
          </Button>
        </div>
        <BottomNav />
      </div>
    )
  }

  const currentCat = cats[currentIndex]

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 p-6 pb-24">
      <div className="w-full max-w-lg mb-6">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">Discover Cats</h1>
        <p className="text-center text-gray-600">
          {cats.length - currentIndex} cat{cats.length - currentIndex !== 1 ? "s" : ""} remaining
        </p>
      </div>

      <CatCard cat={currentCat} onSwipe={handleSwipe} />

      <BottomNav />
    </div>
  )
}
