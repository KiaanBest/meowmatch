"use client"

import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Heart } from "lucide-react"

interface Cat {
  id: string
  name: string
  age: number
  bio: string
  primary_photo_url: string
  personality_tags: string[]
  breed: string
  location: string
  shelter_name: string
  owner_id: string
}

interface FavoritesGridProps {
  cats: Cat[]
  userId: string
}

export function FavoritesGrid({ cats }: FavoritesGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cats.map((cat) => (
        <Link key={cat.id} href={`/cats/${cat.id}`}>
          <Card className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-pink-300">
            <div className="relative h-64 w-full">
              <Image src={cat.primary_photo_url || "/placeholder.svg"} alt={cat.name} fill className="object-cover" />
              <div className="absolute top-3 right-3 bg-pink-500 rounded-full p-2 shadow-lg">
                <Heart className="h-5 w-5 text-white" fill="white" />
              </div>
            </div>
            <CardContent className="p-4">
              <div className="flex items-baseline gap-2 mb-2">
                <h3 className="text-xl font-bold text-gray-800">{cat.name}</h3>
                <span className="text-lg text-gray-600">{cat.age}</span>
              </div>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{cat.bio}</p>
              <div className="flex flex-wrap gap-2 mb-2">
                {cat.personality_tags.slice(0, 3).map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-pink-100 text-pink-700">
                    {tag}
                  </Badge>
                ))}
              </div>
              <div className="text-xs text-gray-500">
                {cat.breed} • {cat.location}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
