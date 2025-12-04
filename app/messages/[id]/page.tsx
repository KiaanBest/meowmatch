import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { MessagesClient } from "./messages-client"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function MessagesPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    redirect("/auth/login")
  }

  // Fetch conversation with cat and owner details
  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select(`
      *,
      cats (
        id,
        name,
        primary_photo_url
      ),
      user_profile:user_id (
        id,
        display_name,
        avatar_url
      ),
      owner_profile:owner_id (
        id,
        display_name,
        avatar_url
      )
    `)
    .eq("id", id)
    .single()

  if (conversationError || !conversation) {
    notFound()
  }

  // Verify user is part of this conversation
  if (conversation.user_id !== user.id && conversation.owner_id !== user.id) {
    notFound()
  }

  // Fetch messages
  const { data: messages, error: messagesError } = await supabase
    .from("messages")
    .select(`
      *,
      sender:sender_id (
        id,
        display_name,
        avatar_url
      )
    `)
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })

  if (messagesError) {
    console.error("[v0] Error fetching messages:", messagesError)
  }

  return <MessagesClient conversation={conversation} initialMessages={messages || []} currentUserId={user.id} />
}
