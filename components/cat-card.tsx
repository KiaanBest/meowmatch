"use client"

import type React from "react"

import { Heart, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

interface CatCardProps {
  cat: {
    id: string
    name: string
    age: number
    bio: string
    primary_photo_url: string
    personality_tags: string[]
    breed: string
    location: string
    shelter_name: string
  }
  onSwipe: (direction: "left" | "right") => void
}

export function CatCard({ cat, onSwipe }: CatCardProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setStartPos({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return

    const deltaX = e.clientX - startPos.x
    const deltaY = e.clientY - startPos.y
    setDragOffset({ x: deltaX, y: deltaY })
  }

  const handleMouseUp = () => {
    if (Math.abs(dragOffset.x) > 100) {
      const direction = dragOffset.x > 0 ? "right" : "left"
      onSwipe(direction)
    }
    setIsDragging(false)
    setDragOffset({ x: 0, y: 0 })
  }

  const rotation = dragOffset.x * 0.1
  const opacity = 1 - Math.abs(dragOffset.x) / 300

  return (
    <div
      className="relative w-full max-w-sm mx-auto touch-none select-none"
      style={{
        transform: `translate(${dragOffset.x}px, ${dragOffset.y}px) rotate(${rotation}deg)`,
        opacity,
        transition: isDragging ? "none" : "all 0.3s ease",
        cursor: isDragging ? "grabbing" : "grab",
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Swipe indicators */}
      {isDragging && (
        <>
          {dragOffset.x > 50 && (
            <div className="absolute top-8 right-8 z-10 rounded-full bg-green-500 p-4 shadow-lg">
              <Heart className="h-12 w-12 text-white" fill="white" />
            </div>
          )}
          {dragOffset.x < -50 && (
            <div className="absolute top-8 left-8 z-10 rounded-full bg-red-500 p-4 shadow-lg">
              <X className="h-12 w-12 text-white" />
            </div>
          )}
        </>
      )}

      <div className="overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="relative h-[500px] w-full">
          <Image
            src={cat.primary_photo_url || "/placeholder.svg"}
            alt={cat.name}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Cat info overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-baseline gap-2 mb-2">
              <h2 className="text-4xl font-bold text-balance">{cat.name}</h2>
              <span className="text-2xl font-medium">{cat.age}</span>
            </div>
            <p className="text-sm text-white/90 mb-3 line-clamp-2 text-pretty">{cat.bio}</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {cat.personality_tags.slice(0, 3).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="bg-white/20 text-white border-white/30 backdrop-blur-sm"
                >
                  {tag}
                </Badge>
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm text-white/80">
              <span>{cat.breed}</span>
              <span>•</span>
              <span>{cat.location}</span>
            </div>
            {cat.shelter_name && <div className="mt-1 text-sm text-white/70">{cat.shelter_name}</div>}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-6 p-6 bg-gradient-to-br from-orange-50 to-pink-50">
          <Button
            size="lg"
            variant="outline"
            className="h-16 w-16 rounded-full border-2 border-red-400 hover:bg-red-50 hover:border-red-500 bg-transparent"
            onClick={() => onSwipe("left")}
          >
            <X className="h-8 w-8 text-red-500" />
          </Button>
          <Button
            size="lg"
            className="h-20 w-20 rounded-full bg-pink-500 hover:bg-pink-600 shadow-lg"
            onClick={() => onSwipe("right")}
          >
            <Heart className="h-10 w-10 text-white" fill="white" />
          </Button>
        </div>
      </div>
    </div>
  )
}
