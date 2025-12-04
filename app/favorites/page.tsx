import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { BottomNav } from "@/components/bottom-nav"
import { FavoritesGrid } from "./favorites-grid"

export default async function FavoritesPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect("/auth/login")
  }

  // Fetch favorited cats (right swipes)
  const { data: favorites, error: favoritesError } = await supabase
    .from("swipes")
    .select(`
      id,
      created_at,
      cat_id,
      cats (
        id,
        name,
        age,
        bio,
        primary_photo_url,
        personality_tags,
        breed,
        location,
        shelter_name,
        owner_id
      )
    `)
    .eq("user_id", user.id)
    .eq("direction", "right")
    .order("created_at", { ascending: false })

  if (favoritesError) {
    console.error("[v0] Error fetching favorites:", favoritesError)
  }

  const favoriteCats = favorites?.map((fav) => fav.cats).filter(Boolean) || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 pb-20">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Your Favorites</h1>
          <p className="text-gray-600 text-lg">
            {favoriteCats.length} cat{favoriteCats.length !== 1 ? "s" : ""} you've liked
          </p>
        </div>

        {favoriteCats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-8xl mb-4">💔</div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Favorites Yet</h2>
            <p className="text-gray-500">Start swiping to find your perfect match!</p>
          </div>
        ) : (
          <FavoritesGrid cats={favoriteCats} userId={user.id} />
        )}
      </div>
      <BottomNav />
    </div>
  )
}
