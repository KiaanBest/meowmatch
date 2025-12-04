"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { LogOut, Save } from "lucide-react"
import { useRouter } from "next/navigation"

interface Profile {
  id: string
  display_name: string
  bio: string | null
  location: string | null
  avatar_url: string | null
  notification_preferences: {
    messages: boolean
    matches: boolean
    community: boolean
  }
}

interface ProfileClientProps {
  user: {
    id: string
    email?: string
  }
  profile: Profile | null
}

export function ProfileClient({ user, profile: initialProfile }: ProfileClientProps) {
  const [profile, setProfile] = useState(initialProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [displayName, setDisplayName] = useState(profile?.display_name || "")
  const [bio, setBio] = useState(profile?.bio || "")
  const [location, setLocation] = useState(profile?.location || "")
  const [notificationPrefs, setNotificationPrefs] = useState(
    profile?.notification_preferences || {
      messages: true,
      matches: true,
      community: true,
    },
  )
  const router = useRouter()
  const supabase = createClient()

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: displayName,
          bio: bio || null,
          location: location || null,
          notification_preferences: notificationPrefs,
        })
        .eq("id", user.id)

      if (error) throw error

      setProfile({
        ...profile!,
        display_name: displayName,
        bio: bio || null,
        location: location || null,
        notification_preferences: notificationPrefs,
      })
      setIsEditing(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error updating profile:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setDisplayName(profile?.display_name || "")
    setBio(profile?.bio || "")
    setLocation(profile?.location || "")
    setNotificationPrefs(
      profile?.notification_preferences || {
        messages: true,
        matches: true,
        community: true,
      },
    )
    setIsEditing(false)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 h-24 w-24 rounded-full bg-gradient-to-br from-pink-400 to-teal-400 flex items-center justify-center text-4xl text-white font-bold shadow-lg">
          {profile?.display_name?.charAt(0).toUpperCase() || "U"}
        </div>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Your Profile</h1>
        <p className="text-gray-600">{user.email}</p>
      </div>

      <Card className="mb-6 border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-800">Personal Information</CardTitle>
          <CardDescription>Manage your profile details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={!isEditing}
              className="border-pink-200 focus:border-pink-400 focus:ring-pink-400"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={!isEditing}
              placeholder="e.g., San Francisco, CA"
              className="border-pink-200 focus:border-pink-400 focus:ring-pink-400"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={!isEditing}
              placeholder="Tell us about yourself..."
              className="border-pink-200 focus:border-pink-400 focus:ring-pink-400 min-h-24"
            />
          </div>

          <div className="flex gap-2 pt-4">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 bg-pink-500 hover:bg-pink-600 text-white"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1 border-pink-300 text-pink-600 hover:bg-pink-50 bg-transparent"
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6 border-none shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-800">Notification Settings</CardTitle>
          <CardDescription>Manage your notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="messages">Messages</Label>
              <p className="text-sm text-gray-500">Get notified about new messages</p>
            </div>
            <Switch
              id="messages"
              checked={notificationPrefs.messages}
              onCheckedChange={(checked) => setNotificationPrefs({ ...notificationPrefs, messages: checked })}
              disabled={!isEditing}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="matches">Matches</Label>
              <p className="text-sm text-gray-500">Get notified about mutual interests</p>
            </div>
            <Switch
              id="matches"
              checked={notificationPrefs.matches}
              onCheckedChange={(checked) => setNotificationPrefs({ ...notificationPrefs, matches: checked })}
              disabled={!isEditing}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="community">Community</Label>
              <p className="text-sm text-gray-500">Get notified about community updates</p>
            </div>
            <Switch
              id="community"
              checked={notificationPrefs.community}
              onCheckedChange={(checked) => setNotificationPrefs({ ...notificationPrefs, community: checked })}
              disabled={!isEditing}
            />
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleSignOut}
        variant="outline"
        className="w-full border-red-300 text-red-600 hover:bg-red-50 bg-transparent"
      >
        <LogOut className="mr-2 h-4 w-4" />
        Sign Out
      </Button>
    </div>
  )
}
