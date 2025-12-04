import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DiscoverClient } from "./discover-client"

export default async function DiscoverPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect("/auth/login")
  }

  // Fetch available cats (template + user-added).
  // We intentionally keep the query simple to avoid edge-case SQL errors
  // so that Discover always shows something if cats exist.
  const { data: cats, error: catsError } = await supabase
    .from("cats")
    .select("*")
    .eq("available", true)
    .limit(20)

  if (catsError) {
    console.error("[v0] Error fetching cats:", catsError)
  }

  return <DiscoverClient cats={cats || []} userId={user.id} />
}
