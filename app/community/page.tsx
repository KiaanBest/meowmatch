import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { BottomNav } from "@/components/bottom-nav"
import { CommunityClient } from "./community-client"

export default async function CommunityPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect("/auth/login")
  }

  // Fetch community posts with author and cat info
  const { data: posts, error: postsError } = await supabase
    .from("posts")
    .select(`
      *,
      profiles:user_id (
        id,
        display_name,
        avatar_url
      ),
      cats:cat_id (
        id,
        name,
        primary_photo_url
      ),
      post_likes (
        user_id
      )
    `)
    .order("created_at", { ascending: false })
    .limit(50)

  if (postsError) {
    console.error("[v0] Error fetching posts:", postsError)
  }

  // Get users the current user is following
  const { data: following, error: followingError } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", user.id)

  if (followingError) {
    console.error("[v0] Error fetching following:", followingError)
  }

  const followingIds = following?.map((f) => f.following_id) || []

  // Get suggested users to follow
  const { data: suggestedUsers, error: suggestedError } = await supabase
    .from("profiles")
    .select(`
      id,
      display_name,
      avatar_url,
      bio
    `)
    .neq("id", user.id)
    .not("id", "in", `(${followingIds.join(",") || "''"})`)
    .limit(5)

  if (suggestedError) {
    console.error("[v0] Error fetching suggested users:", suggestedError)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 pb-20">
      <CommunityClient
        initialPosts={posts || []}
        currentUserId={user.id}
        followingIds={followingIds}
        suggestedUsers={suggestedUsers || []}
      />
      <BottomNav />
    </div>
  )
}
