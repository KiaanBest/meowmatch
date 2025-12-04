"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, UserPlus, UserCheck, Heart, MapPin } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface Profile {
  id: string
  display_name: string
  bio: string | null
  location: string | null
  avatar_url: string | null
}

interface Post {
  id: string
  content: string
  image_url: string | null
  likes_count: number
  created_at: string
  cats: {
    id: string
    name: string
    primary_photo_url: string
  } | null
  post_likes: { user_id: string }[]
}

interface Cat {
  id: string
  name: string
  age: number
  primary_photo_url: string
  personality_tags: string[]
  location: string
}

interface UserProfileClientProps {
  profile: Profile
  currentUserId: string
  isFollowing: boolean
  posts: Post[]
  cats: Cat[]
}

export function UserProfileClient({
  profile,
  currentUserId,
  isFollowing: initialIsFollowing,
  posts,
  cats,
}: UserProfileClientProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleToggleFollow = async () => {
    setIsLoading(true)
    try {
      if (isFollowing) {
        await supabase.from("follows").delete().eq("follower_id", currentUserId).eq("following_id", profile.id)
        setIsFollowing(false)
      } else {
        await supabase.from("follows").insert({
          follower_id: currentUserId,
          following_id: profile.id,
        })
        setIsFollowing(true)
      }
    } catch (error) {
      console.error("[v0] Error toggling follow:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleLike = async (postId: string, isLiked: boolean) => {
    try {
      if (isLiked) {
        await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", currentUserId)
      } else {
        await supabase.from("post_likes").insert({ post_id: postId, user_id: currentUserId })
      }
      router.refresh()
    } catch (error) {
      console.error("[v0] Error toggling like:", error)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-pink-100">
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-bold text-gray-800">{profile.display_name}</h1>
          <div className="w-10" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 h-24 w-24 rounded-full bg-gradient-to-br from-pink-400 to-teal-400 flex items-center justify-center text-4xl text-white font-bold shadow-lg">
            {profile.display_name.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">{profile.display_name}</h2>
          {profile.location && (
            <div className="flex items-center justify-center gap-2 text-gray-600 mb-2">
              <MapPin className="h-4 w-4" />
              <span>{profile.location}</span>
            </div>
          )}
          {profile.bio && <p className="text-gray-600 max-w-md mx-auto mb-4">{profile.bio}</p>}
          <Button
            onClick={handleToggleFollow}
            disabled={isLoading}
            className={`${
              isFollowing
                ? "bg-pink-100 text-pink-600 hover:bg-pink-200 border-2 border-pink-300"
                : "bg-pink-500 hover:bg-pink-600 text-white"
            }`}
          >
            {isFollowing ? (
              <>
                <UserCheck className="mr-2 h-4 w-4" />
                Following
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Follow
              </>
            )}
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="posts">Posts ({posts.length})</TabsTrigger>
            <TabsTrigger value="cats">Cats ({cats.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-6">
            {posts.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📝</div>
                <p className="text-gray-500">No posts yet</p>
              </div>
            ) : (
              posts.map((post) => {
                const isLiked = post.post_likes.some((like) => like.user_id === currentUserId)
                return (
                  <Card key={post.id} className="border-none shadow-xl">
                    <CardContent className="p-6">
                      <p className="text-gray-700 mb-3 leading-relaxed">{post.content}</p>
                      {post.cats && (
                        <Link href={`/cats/${post.cats.id}`}>
                          <div className="relative h-64 rounded-xl overflow-hidden mb-3 cursor-pointer">
                            <Image
                              src={post.cats.primary_photo_url || "/placeholder.svg"}
                              alt={post.cats.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        </Link>
                      )}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                        <button
                          onClick={() => handleToggleLike(post.id, isLiked)}
                          className="flex items-center gap-2 text-gray-600 hover:text-pink-600"
                        >
                          <Heart className={`h-5 w-5 ${isLiked ? "fill-pink-500 text-pink-500" : ""}`} />
                          <span className="text-sm font-medium">{post.likes_count}</span>
                        </button>
                        <span className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )
              })
            )}
          </TabsContent>

          <TabsContent value="cats">
            {cats.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🐱</div>
                <p className="text-gray-500">No cats available for adoption</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {cats.map((cat) => (
                  <Link key={cat.id} href={`/cats/${cat.id}`}>
                    <Card className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-pink-300">
                      <div className="relative h-64 w-full">
                        <Image
                          src={cat.primary_photo_url || "/placeholder.svg"}
                          alt={cat.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <CardContent className="p-4">
                        <div className="flex items-baseline gap-2 mb-2">
                          <h3 className="text-xl font-bold text-gray-800">{cat.name}</h3>
                          <span className="text-lg text-gray-600">{cat.age}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {cat.personality_tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="bg-pink-100 text-pink-700">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="text-xs text-gray-500">{cat.location}</div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
