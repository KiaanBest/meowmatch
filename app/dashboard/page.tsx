import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { DashboardClient } from "./dashboard-client"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect("/auth/login")
  }

  // Basic profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, location")
    .eq("id", user.id)
    .single()

  // A few favourites
  const { data: favorites } = await supabase
    .from("swipes")
    .select(
      `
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
        shelter_name
      )
    `,
    )
    .eq("user_id", user.id)
    .eq("direction", "right")
    .order("created_at", { ascending: false })
    .limit(4)

  const favoriteCats = favorites?.map((fav) => fav.cats).filter(Boolean) || []

  // Recommended cats (similar to Discover)
  const { data: recommendedCats } = await supabase
    .from("cats")
    .select("*")
    .eq("available", true)
    .limit(6)

  // A few recent community posts
  const { data: posts } = await supabase
    .from("posts")
    .select(
      `
      id,
      content,
      created_at,
      profiles:user_id (
        id,
        display_name,
        avatar_url
      )
    `,
    )
    .order("created_at", { ascending: false })
    .limit(3)

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 pb-20">
      <DashboardClient
        user={{ id: user.id, email: user.email ?? null }}
        profile={profile || null}
        favorites={favoriteCats}
        recommended={recommendedCats || []}
        posts={posts || []}
      />
    </div>
  )
}


