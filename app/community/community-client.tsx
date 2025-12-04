"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Heart, MessageCircle, UserPlus, UserCheck } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { useRouter } from "next/navigation"

interface Post {
  id: string
  user_id: string
  cat_id: string | null
  content: string
  image_url: string | null
  likes_count: number
  created_at: string
  profiles: {
    id: string
    display_name: string
    avatar_url: string | null
  }
  cats: {
    id: string
    name: string
    primary_photo_url: string
  } | null
  post_likes: { user_id: string }[]
}

interface SuggestedUser {
  id: string
  display_name: string
  avatar_url: string | null
  bio: string | null
}

interface CommunityClientProps {
  initialPosts: Post[]
  currentUserId: string
  followingIds: string[]
  suggestedUsers: SuggestedUser[]
}

export function CommunityClient({
  initialPosts,
  currentUserId,
  followingIds: initialFollowingIds,
  suggestedUsers,
}: CommunityClientProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [newPostContent, setNewPostContent] = useState("")
  const [isPosting, setIsPosting] = useState(false)
  const [showNewPost, setShowNewPost] = useState(false)
  const [followingIds, setFollowingIds] = useState<string[]>(initialFollowingIds)
  const supabase = createClient()
  const router = useRouter()

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPostContent.trim() || isPosting) return

    setIsPosting(true)
    try {
      const { data, error } = await supabase
        .from("posts")
        .insert({
          user_id: currentUserId,
          content: newPostContent.trim(),
        })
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
        .single()

      if (error) throw error

      setPosts([data, ...posts])
      setNewPostContent("")
      setShowNewPost(false)
    } catch (error) {
      console.error("[v0] Error creating post:", error)
    } finally {
      setIsPosting(false)
    }
  }

  const handleToggleLike = async (postId: string, isLiked: boolean) => {
    try {
      if (isLiked) {
        await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", currentUserId)

        setPosts(
          posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  likes_count: post.likes_count - 1,
                  post_likes: post.post_likes.filter((like) => like.user_id !== currentUserId),
                }
              : post,
          ),
        )
      } else {
        await supabase.from("post_likes").insert({ post_id: postId, user_id: currentUserId })

        setPosts(
          posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  likes_count: post.likes_count + 1,
                  post_likes: [...post.post_likes, { user_id: currentUserId }],
                }
              : post,
          ),
        )
      }
    } catch (error) {
      console.error("[v0] Error toggling like:", error)
    }
  }

  const handleToggleFollow = async (userId: string, isFollowing: boolean) => {
    try {
      if (isFollowing) {
        await supabase.from("follows").delete().eq("follower_id", currentUserId).eq("following_id", userId)

        setFollowingIds(followingIds.filter((id) => id !== userId))
      } else {
        await supabase.from("follows").insert({
          follower_id: currentUserId,
          following_id: userId,
        })

        setFollowingIds([...followingIds, userId])
      }
      router.refresh()
    } catch (error) {
      console.error("[v0] Error toggling follow:", error)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Community</h1>
        <p className="text-gray-600 text-lg">Share cute moments and connect with other cat lovers</p>
      </div>

      {/* Suggested Users */}
      {suggestedUsers.length > 0 && (
        <Card className="mb-6 border-none shadow-xl">
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-800">Suggested People</h2>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {suggestedUsers.map((user) => (
                <div key={user.id} className="flex flex-col items-center min-w-32 p-3 rounded-lg hover:bg-gray-50">
                  <Link href={`/users/${user.id}`}>
                    <div className="h-16 w-16 rounded-full bg-gradient-to-br from-pink-400 to-teal-400 flex items-center justify-center text-white text-xl font-bold mb-2">
                      {user.display_name.charAt(0).toUpperCase()}
                    </div>
                  </Link>
                  <p className="text-sm font-medium text-gray-800 text-center mb-2 line-clamp-1">{user.display_name}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleFollow(user.id, false)}
                    className="border-pink-300 text-pink-600 hover:bg-pink-50 text-xs"
                  >
                    <UserPlus className="h-3 w-3 mr-1" />
                    Follow
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* New Post */}
      <Card className="mb-6 border-none shadow-xl">
        <CardContent className="p-4">
          {!showNewPost ? (
            <Button
              onClick={() => setShowNewPost(true)}
              variant="outline"
              className="w-full border-pink-300 text-pink-600 hover:bg-pink-50"
            >
              Share a cute moment...
            </Button>
          ) : (
            <form onSubmit={handleCreatePost} className="space-y-4">
              <Textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share something about your cat or adoption journey..."
                className="border-pink-200 focus:border-pink-400 focus:ring-pink-400 min-h-24"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={isPosting || !newPostContent.trim()}
                  className="flex-1 bg-pink-500 hover:bg-pink-600 text-white"
                >
                  {isPosting ? "Posting..." : "Post"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowNewPost(false)
                    setNewPostContent("")
                  }}
                  className="border-gray-300"
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-6">
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-8xl mb-4">🐾</div>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">No posts yet</h2>
            <p className="text-gray-500">Be the first to share something!</p>
          </div>
        ) : (
          posts.map((post) => {
            const isLiked = post.post_likes.some((like) => like.user_id === currentUserId)
            const isOwnPost = post.user_id === currentUserId
            const isFollowing = followingIds.includes(post.user_id)

            return (
              <Card key={post.id} className="border-none shadow-xl overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Link href={`/users/${post.profiles.id}`}>
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-pink-400 to-teal-400 flex items-center justify-center text-white font-bold cursor-pointer">
                          {post.profiles.display_name.charAt(0).toUpperCase()}
                        </div>
                      </Link>
                      <div>
                        <Link href={`/users/${post.profiles.id}`}>
                          <p className="font-semibold text-gray-800 hover:text-pink-600">
                            {post.profiles.display_name}
                          </p>
                        </Link>
                        <p className="text-sm text-gray-500">
                          {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    {!isOwnPost && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleFollow(post.user_id, isFollowing)}
                        className={`${
                          isFollowing ? "border-pink-500 bg-pink-50 text-pink-600" : "border-pink-300 text-pink-600"
                        } hover:bg-pink-50`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck className="h-4 w-4 mr-1" />
                            Following
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-4 w-4 mr-1" />
                            Follow
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-gray-700 mb-3 leading-relaxed text-pretty">{post.content}</p>

                  {post.cats && (
                    <Link href={`/cats/${post.cats.id}`}>
                      <div className="relative h-64 rounded-xl overflow-hidden mb-3 cursor-pointer hover:opacity-95 transition-opacity">
                        <Image
                          src={post.cats.primary_photo_url || "/placeholder.svg"}
                          alt={post.cats.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </Link>
                  )}

                  {post.image_url && !post.cats && (
                    <div className="relative h-64 rounded-xl overflow-hidden mb-3">
                      <Image
                        src={post.image_url || "/placeholder.svg"}
                        alt="Post image"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-4 pt-3 border-t border-gray-200">
                    <button
                      onClick={() => handleToggleLike(post.id, isLiked)}
                      className="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors"
                    >
                      <Heart className={`h-5 w-5 ${isLiked ? "fill-pink-500 text-pink-500" : ""}`} />
                      <span className="text-sm font-medium">{post.likes_count}</span>
                    </button>
                    <button className="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors">
                      <MessageCircle className="h-5 w-5" />
                      <span className="text-sm font-medium">Comment</span>
                    </button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
