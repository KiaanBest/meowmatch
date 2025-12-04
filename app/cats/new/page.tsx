import { redirect } from "next/navigation"

import { BottomNav } from "@/components/bottom-nav"
import { createClient } from "@/lib/supabase/server"
import { NewCatClient } from "./new-cat-client"

export default async function NewCatPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("location")
    .eq("id", user.id)
    .single()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 pb-20">
      <NewCatClient userId={user.id} defaultLocation={profile?.location ?? ""} />
      <BottomNav />
    </div>
  )
}


