"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Send } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Message {
  id: string
  content: string
  sender_id: string
  created_at: string
  sender: {
    id: string
    display_name: string
    avatar_url: string | null
  }
}

interface Conversation {
  id: string
  cat_id: string
  user_id: string
  owner_id: string
  cats: {
    id: string
    name: string
    primary_photo_url: string
  }
  user_profile: {
    id: string
    display_name: string
    avatar_url: string | null
  }
  owner_profile: {
    id: string
    display_name: string
    avatar_url: string | null
  }
}

interface MessagesClientProps {
  conversation: Conversation
  initialMessages: Message[]
  currentUserId: string
}

export function MessagesClient({ conversation, initialMessages, currentUserId }: MessagesClientProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [newMessage, setNewMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const otherUser = currentUserId === conversation.user_id ? conversation.owner_profile : conversation.user_profile

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending) return

    setIsSending(true)
    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversation.id,
          sender_id: currentUserId,
          content: newMessage.trim(),
        })
        .select(`
          *,
          sender:sender_id (
            id,
            display_name,
            avatar_url
          )
        `)
        .single()

      if (error) throw error

      setMessages([...messages, data])
      setNewMessage("")
    } catch (error) {
      console.error("[v0] Error sending message:", error)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-pink-100">
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div className="flex items-center gap-3 flex-1">
            <div className="relative h-10 w-10 rounded-full overflow-hidden">
              {conversation.cats.primary_photo_url ? (
                <Image
                  src={conversation.cats.primary_photo_url || "/placeholder.svg"}
                  alt={conversation.cats.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-pink-400 to-teal-400" />
              )}
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">{conversation.cats.name}</h2>
              <p className="text-sm text-gray-600">{otherUser.display_name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Start a conversation</h3>
            <p className="text-gray-500">
              Ask about {conversation.cats.name}, request more photos, or arrange a visit!
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.sender_id === currentUserId
            return (
              <div key={message.id} className={`flex gap-2 ${isOwnMessage ? "flex-row-reverse" : "flex-row"}`}>
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-pink-400 to-teal-400 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {message.sender.display_name.charAt(0).toUpperCase()}
                </div>
                <div
                  className={`max-w-xs rounded-2xl px-4 py-2 ${
                    isOwnMessage
                      ? "bg-pink-500 text-white rounded-tr-sm"
                      : "bg-white text-gray-800 rounded-tl-sm shadow-md"
                  }`}
                >
                  <p className="text-sm leading-relaxed">{message.content}</p>
                  <p className={`text-xs mt-1 ${isOwnMessage ? "text-pink-100" : "text-gray-500"}`}>
                    {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 bg-white/80 backdrop-blur-sm p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2 max-w-4xl mx-auto">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={`Message about ${conversation.cats.name}...`}
            className="flex-1 border-pink-200 focus:border-pink-400 focus:ring-pink-400"
            disabled={isSending}
          />
          <Button
            type="submit"
            disabled={isSending || !newMessage.trim()}
            className="bg-pink-500 hover:bg-pink-600 text-white"
          >
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  )
}
