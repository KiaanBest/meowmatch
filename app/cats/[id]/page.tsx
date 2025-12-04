import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { CatDetailClient } from "./cat-detail-client"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function CatDetailPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect("/auth/login")
  }

  const { data: cat, error: catError } = await supabase
    .from("cats")
    .select(`
      *,
      profiles:owner_id (
        id,
        display_name,
        avatar_url
      )
    `)
    .eq("id", id)
    .single()

  if (catError || !cat) {
    notFound()
  }

  // Check if user has favorited this cat
  const { data: swipe } = await supabase
    .from("swipes")
    .select("direction")
    .eq("user_id", user.id)
    .eq("cat_id", id)
    .single()

  const isFavorited = swipe?.direction === "right"

  return <CatDetailClient cat={cat} userId={user.id} isFavorited={isFavorited} />
}
