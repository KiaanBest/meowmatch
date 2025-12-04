"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, Heart, MessageCircle, MapPin, DollarSign } from "lucide-react"

interface Cat {
  id: string
  name: string
  age: number
  bio: string
  primary_photo_url: string
  photos: string[]
  personality_tags: string[]
  breed: string
  gender: string
  color: string
  size: string
  health_info: string | null
  special_needs: string | null
  owner_id: string
  owner_type: string
  shelter_name: string | null
  location: string
  adoption_fee: number | null
  profiles: {
    id: string
    display_name: string
    avatar_url: string | null
  }
}

interface CatDetailClientProps {
  cat: Cat
  userId: string
  isFavorited: boolean
}

export function CatDetailClient({ cat, userId, isFavorited: initialIsFavorited }: CatDetailClientProps) {
  const [isFavorited, setIsFavorited] = useState(initialIsFavorited)
  const [isLoading, setIsLoading] = useState(false)
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const router = useRouter()
  const supabase = createClient()

  const allPhotos = [cat.primary_photo_url, ...(cat.photos || [])]

  const handleToggleFavorite = async () => {
    setIsLoading(true)
    try {
      if (isFavorited) {
        // Remove from favorites
        await supabase.from("swipes").delete().eq("user_id", userId).eq("cat_id", cat.id)
        setIsFavorited(false)
      } else {
        // Add to favorites
        await supabase.from("swipes").upsert({
          user_id: userId,
          cat_id: cat.id,
          direction: "right",
        })
        setIsFavorited(true)
      }
    } catch (error) {
      console.error("[v0] Error toggling favorite:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleMessage = async () => {
    setIsLoading(true)
    try {
      // Create or get existing conversation
      const { data: existingConversation } = await supabase
        .from("conversations")
        .select("id")
        .eq("user_id", userId)
        .eq("cat_id", cat.id)
        .single()

      if (existingConversation) {
        router.push(`/messages/${existingConversation.id}`)
      } else {
        const { data: newConversation, error } = await supabase
          .from("conversations")
          .insert({
            user_id: userId,
            cat_id: cat.id,
            owner_id: cat.owner_id,
          })
          .select()
          .single()

        if (error) throw error
        router.push(`/messages/${newConversation.id}`)
      }
    } catch (error) {
      console.error("[v0] Error creating conversation:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="hover:bg-pink-100">
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-bold text-gray-800">{cat.name}</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleFavorite}
            disabled={isLoading}
            className="hover:bg-pink-100"
          >
            <Heart className={`h-6 w-6 ${isFavorited ? "fill-pink-500 text-pink-500" : "text-gray-600"}`} />
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Photo Gallery */}
        <div className="mb-6">
          <div className="relative h-96 rounded-3xl overflow-hidden shadow-2xl">
            <Image
              src={allPhotos[currentPhotoIndex] || "/placeholder.svg"}
              alt={`${cat.name} photo ${currentPhotoIndex + 1}`}
              fill
              className="object-cover"
              priority
            />
          </div>
          {allPhotos.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
              {allPhotos.map((photo, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentPhotoIndex(index)}
                  className={`relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                    index === currentPhotoIndex ? "border-pink-500 scale-110" : "border-gray-300"
                  }`}
                >
                  <Image
                    src={photo || "/placeholder.svg"}
                    alt={`Thumbnail ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Basic Info Card */}
        <Card className="mb-6 border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-800 mb-1">
                  {cat.name}, {cat.age}
                </h2>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="h-4 w-4" />
                  <span>{cat.location}</span>
                </div>
              </div>
              {cat.adoption_fee && (
                <div className="flex items-center gap-1 text-2xl font-bold text-pink-600">
                  <DollarSign className="h-6 w-6" />
                  {cat.adoption_fee}
                </div>
              )}
            </div>

            <p className="text-gray-700 text-lg mb-4 leading-relaxed text-pretty">{cat.bio}</p>

            {/* Personality Tags */}
            <div className="flex flex-wrap gap-2 mb-6">
              {cat.personality_tags.map((tag) => (
                <Badge key={tag} className="bg-pink-100 text-pink-700 text-sm px-3 py-1">
                  {tag}
                </Badge>
              ))}
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Breed</p>
                <p className="font-medium text-gray-800">{cat.breed}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Gender</p>
                <p className="font-medium text-gray-800 capitalize">{cat.gender}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Color</p>
                <p className="font-medium text-gray-800">{cat.color}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Size</p>
                <p className="font-medium text-gray-800 capitalize">{cat.size}</p>
              </div>
            </div>

            {/* Health Info */}
            {cat.health_info && (
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-1">Health Info</p>
                <p className="text-gray-700">{cat.health_info}</p>
              </div>
            )}

            {/* Special Needs */}
            {cat.special_needs && (
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-1">Special Needs</p>
                <p className="text-gray-700">{cat.special_needs}</p>
              </div>
            )}

            {/* Owner/Shelter Info */}
            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-2">{cat.owner_type === "shelter" ? "Shelter" : "Owner"}</p>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-pink-400 to-teal-400 flex items-center justify-center text-white font-bold">
                  {cat.shelter_name?.charAt(0) || cat.profiles.display_name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-800">{cat.shelter_name || cat.profiles.display_name}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 pb-8">
          <Button
            onClick={handleMessage}
            disabled={isLoading}
            className="flex-1 bg-pink-500 hover:bg-pink-600 text-white h-14 text-lg shadow-lg"
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            Send Message
          </Button>
        </div>
      </div>
    </div>
  )
}
