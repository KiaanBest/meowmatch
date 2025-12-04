import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { BottomNav } from "@/components/bottom-nav"
import { UserProfileClient } from "./user-profile-client"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function UserProfilePage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect("/auth/login")
  }

  // If viewing own profile, redirect to /profile
  if (id === user.id) {
    redirect("/profile")
  }

  // Fetch user profile
  const { data: profile, error: profileError } = await supabase.from("profiles").select("*").eq("id", id).single()

  if (profileError || !profile) {
    notFound()
  }

  // Check if current user follows this user
  const { data: followData } = await supabase
    .from("follows")
    .select("id")
    .eq("follower_id", user.id)
    .eq("following_id", id)
    .single()

  const isFollowing = !!followData

  // Fetch user's posts
  const { data: posts, error: postsError } = await supabase
    .from("posts")
    .select(`
      *,
      cats:cat_id (
        id,
        name,
        primary_photo_url
      ),
      post_likes (
        user_id
      )
    `)
    .eq("user_id", id)
    .order("created_at", { ascending: false })

  if (postsError) {
    console.error("[v0] Error fetching user posts:", postsError)
  }

  // Fetch user's cats
  const { data: cats, error: catsError } = await supabase
    .from("cats")
    .select("*")
    .eq("owner_id", id)
    .eq("available", true)

  if (catsError) {
    console.error("[v0] Error fetching user cats:", catsError)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 pb-20">
      <UserProfileClient
        profile={profile}
        currentUserId={user.id}
        isFollowing={isFollowing}
        posts={posts || []}
        cats={cats || []}
      />
      <BottomNav />
    </div>
  )
}
