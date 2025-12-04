"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface NewCatClientProps {
  userId: string
  defaultLocation: string
}

export function NewCatClient({ userId, defaultLocation }: NewCatClientProps) {
  const router = useRouter()
  const supabase = createClient()

  const [name, setName] = useState("")
  const [age, setAge] = useState<number | "">("")
  const [bio, setBio] = useState("")
  const [primaryPhotoUrl, setPrimaryPhotoUrl] = useState("")
  const [extraPhotoUrls, setExtraPhotoUrls] = useState("")
  const [breed, setBreed] = useState("")
  const [color, setColor] = useState("")
  const [gender, setGender] = useState<"male" | "female" | "unknown">("unknown")
  const [size, setSize] = useState<"small" | "medium" | "large">("medium")
  const [personality, setPersonality] = useState("")
  const [location, setLocation] = useState(defaultLocation)
  const [adoptionFee, setAdoptionFee] = useState<string>("")
  const [ownerType, setOwnerType] = useState<"individual" | "shelter">("individual")
  const [shelterName, setShelterName] = useState("")

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      if (!name.trim() || age === "" || !bio.trim() || !primaryPhotoUrl.trim()) {
        setError("Please fill in name, age, bio, and main photo URL.")
        setIsSubmitting(false)
        return
      }

      const photosArray = extraPhotoUrls
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)

      const personalityArray = personality
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)

      const { data, error: insertError } = await supabase
        .from("cats")
        .insert({
          name: name.trim(),
          age: typeof age === "string" ? parseInt(age, 10) : age,
          bio: bio.trim(),
          primary_photo_url: primaryPhotoUrl.trim(),
          photos: photosArray,
          personality_tags: personalityArray,
          breed: breed || null,
          gender,
          color: color || null,
          size,
          health_info: null,
          special_needs: null,
          owner_id: userId,
          owner_type: ownerType,
          shelter_name: ownerType === "shelter" ? shelterName || null : null,
          location: location || null,
          adoption_fee: adoptionFee ? Number(adoptionFee) : null,
        })
        .select("id")
        .single()

      if (insertError) {
        console.error("[new-cat] Error inserting cat:", insertError)
        setError("Could not save your cat. Please try again.")
        setIsSubmitting(false)
        return
      }

      if (data?.id) {
        router.push(`/cats/${data.id}`)
      } else {
        router.push("/dashboard")
      }
    } catch (err) {
      console.error("[new-cat] Unexpected error:", err)
      setError("Something went wrong. Please try again.")
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 pt-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-500">Add your cat</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Create a profile for your cat</h1>
        <p className="mt-1 text-xs text-slate-600">
          Fill in a few details so other humans can discover and fall in love with your cat.
        </p>
      </div>

      <Card className="border-none bg-white/80 shadow-[0_22px_60px_rgba(148,163,184,0.45)] backdrop-blur-xl">
        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Cat name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="age">Age (years)</Label>
                <Input
                  id="age"
                  type="number"
                  min={0}
                  value={age}
                  onChange={(e) => setAge(e.target.value === "" ? "" : Number(e.target.value))}
                  required
                  className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">Short bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                required
                placeholder="Tell people what makes your cat special, their personality, and what kind of home suits them."
                className="min-h-24 rounded-2xl border-pink-200/70 bg-white/80 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="primaryPhotoUrl">Main photo URL</Label>
              <Input
                id="primaryPhotoUrl"
                value={primaryPhotoUrl}
                onChange={(e) => setPrimaryPhotoUrl(e.target.value)}
                required
                placeholder="https://example.com/my-cat.jpg"
                className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
              />
              <p className="text-[0.7rem] text-slate-500">
                For now, paste a direct image URL. For a full app you can later hook this up to Supabase Storage.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="extraPhotoUrls">Extra photo URLs (optional)</Label>
              <Input
                id="extraPhotoUrls"
                value={extraPhotoUrls}
                onChange={(e) => setExtraPhotoUrls(e.target.value)}
                placeholder="Comma-separated URLs, e.g. https://.../1.jpg, https://.../2.jpg"
                className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="breed">Breed (optional)</Label>
                <Input
                  id="breed"
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="color">Color (optional)</Label>
                <Input
                  id="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adoptionFee">Adoption fee (optional)</Label>
                <Input
                  id="adoptionFee"
                  type="number"
                  min={0}
                  step="0.01"
                  value={adoptionFee}
                  onChange={(e) => setAdoptionFee(e.target.value)}
                  className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Gender</Label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as "male" | "female" | "unknown")}
                  className="h-9 w-full rounded-xl border-pink-200/70 bg-white/80 px-2 text-sm"
                >
                  <option value="unknown">Unknown</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Size</Label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value as "small" | "medium" | "large")}
                  className="h-9 w-full rounded-xl border-pink-200/70 bg-white/80 px-2 text-sm"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. London, UK"
                  className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="personality">Personality tags (optional)</Label>
              <Input
                id="personality"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                placeholder="Comma-separated, e.g. playful, cuddly, good with kids"
                className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Owner type</Label>
                <select
                  value={ownerType}
                  onChange={(e) => setOwnerType(e.target.value as "individual" | "shelter")}
                  className="h-9 w-full rounded-xl border-pink-200/70 bg-white/80 px-2 text-sm"
                >
                  <option value="individual">Individual</option>
                  <option value="shelter">Shelter / rescue</option>
                </select>
              </div>
              {ownerType === "shelter" && (
                <div className="space-y-1.5">
                  <Label htmlFor="shelterName">Shelter name</Label>
                  <Input
                    id="shelterName"
                    value={shelterName}
                    onChange={(e) => setShelterName(e.target.value)}
                    className="h-9 rounded-xl border-pink-200/70 bg-white/80 text-sm"
                  />
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-2xl bg-red-50/90 px-3 py-2 text-[0.7rem] text-red-700">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="mt-2 w-full rounded-full bg-gradient-to-r from-pink-500 to-teal-400 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(244,114,182,0.75)] hover:brightness-110"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save cat profile"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}


