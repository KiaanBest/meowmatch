"use client"

import type React from "react"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Heart, PawPrint, Sparkles, Users } from "lucide-react"

import { BottomNav } from "@/components/bottom-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface Cat {
  id: string
  name: string
  age: number
  bio: string
  primary_photo_url: string
  personality_tags?: string[]
  breed: string
  location: string
  shelter_name?: string | null
}

interface PostSummary {
  id: string
  content: string
  created_at: string
  profiles: {
    id: string
    display_name: string
    avatar_url: string | null
  }
}

interface DashboardClientProps {
  user: {
    id: string
    email: string | null
  }
  profile: {
    id: string
    display_name: string | null
    avatar_url: string | null
    location: string | null
  } | null
  favorites: Cat[]
  recommended: Cat[]
  posts: PostSummary[]
}

export function DashboardClient({ user, profile, favorites, recommended, posts }: DashboardClientProps) {
  const displayName = profile?.display_name || user.email || "Cat lover"

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 pt-6 pb-24">
      {/* Hero */}
      <section className="relative">
        <motion.div
          className="absolute inset-x-0 -top-6 h-40 rounded-[3rem] bg-gradient-to-r from-pink-200/50 via-white/60 to-teal-200/50 blur-3xl"
          aria-hidden="true"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-500">
              Meow Match Dashboard
            </p>
            <h1 className="mt-1 text-balance text-3xl font-bold text-slate-900">
              Welcome back, {displayName.split(" ")[0]} 🐾
            </h1>
            <p className="mt-1 max-w-md text-sm text-slate-600">
              This is your cat dating HQ. Swipe, favourite, share moments, and chat with shelters and owners.
            </p>
          </div>
          <motion.div
            className="hidden h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-teal-400 text-3xl text-white shadow-[0_18px_40px_rgba(244,114,182,0.75)] sm:flex"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <PawPrint className="h-8 w-8" />
          </motion.div>
        </div>

        {/* Quick stats / actions */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <DashboardStatChip
            label="Favourites"
            value={favorites.length}
            icon={<Heart className="h-4 w-4" />}
            href="/favorites"
          />
          <DashboardStatChip
            label="New cats"
            value={recommended.length}
            icon={<Sparkles className="h-4 w-4" />}
            href="/discover"
          />
          <DashboardStatChip
            label="Community"
            value={posts.length}
            icon={<Users className="h-4 w-4" />}
            href="/community"
          />
        </div>
      </section>

      {/* Primary actions */}
      <section className="grid gap-3 sm:grid-cols-4">
        <QuickActionCard
          title="Start swiping"
          description="Find new cats to fall in love with."
          cta="Open Discover"
          href="/discover"
        />
        <QuickActionCard
          title="View favourites"
          description="Review cats you’ve liked."
          cta="Open Favourites"
          href="/favorites"
        />
        <QuickActionCard
          title="Share a moment"
          description="Post updates and cute stories."
          cta="Open Community"
          href="/community"
        />
        <QuickActionCard
          title="Add your cat"
          description="Create a profile for your own cat."
          cta="Add cat"
          href="/cats/new"
        />
      </section>

      {/* Favourites */}
      <section>
        <SectionHeader title="Your favourite cats" subtitle="Quick access to cats you’ve already liked." />
        {favorites.length === 0 ? (
          <EmptyHint
            message="You haven’t liked any cats yet."
            ctaLabel="Start swiping"
            href="/discover"
          />
        ) : (
          <div className="mt-3 flex gap-4 overflow-x-auto pb-1">
            {favorites.map((cat) => (
              <Link key={cat.id} href={`/cats/${cat.id}`} className="group relative min-w-[220px] max-w-xs">
                <motion.div
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="overflow-hidden rounded-3xl bg-white/80 shadow-[0_18px_40px_rgba(148,163,184,0.55)] backdrop-blur-md"
                >
                  <div className="relative h-40 w-full">
                    <Image
                      src={cat.primary_photo_url || "/placeholder.svg"}
                      alt={cat.name}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 left-3 right-3 flex items-baseline justify-between text-white">
                      <div>
                        <p className="text-sm font-semibold">{cat.name}</p>
                        <p className="text-[0.7rem] text-white/80">{cat.location}</p>
                      </div>
                      <Heart className="h-4 w-4 text-pink-300" />
                    </div>
                  </div>
                  <CardContent className="p-3">
                    <p className="line-clamp-2 text-[0.75rem] text-slate-600">{cat.bio}</p>
                    {cat.personality_tags && cat.personality_tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {cat.personality_tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} className="rounded-full bg-pink-50 text-[0.65rem] text-pink-700">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recommended */}
      <section>
        <SectionHeader
          title="Fresh cats near you"
          subtitle="A few suggestions to get your next swiping session started."
        />
        {recommended.length === 0 ? (
          <EmptyHint
            message="No recommended cats right now."
            ctaLabel="Check community"
            href="/community"
          />
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {recommended.map((cat) => (
              <Link key={cat.id} href={`/cats/${cat.id}`}>
                <Card className="overflow-hidden border-none bg-white/80 shadow-[0_18px_40px_rgba(148,163,184,0.55)] backdrop-blur-md">
                  <div className="relative h-32 w-full">
                    <Image
                      src={cat.primary_photo_url || "/placeholder.svg"}
                      alt={cat.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <CardContent className="p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{cat.name}</p>
                      <span className="text-xs text-slate-500">{cat.age}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[0.75rem] text-slate-600">{cat.bio}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Community */}
      <section>
        <SectionHeader
          title="Latest community moments"
          subtitle="See what other humans and their cats are up to."
        />
        {posts.length === 0 ? (
          <EmptyHint
            message="No posts yet. Be the first to share something!"
            ctaLabel="Open community"
            href="/community"
          />
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {posts.map((post) => (
              <Card
                key={post.id}
                className="border-none bg-white/80 shadow-[0_18px_40px_rgba(148,163,184,0.55)] backdrop-blur-md"
              >
                <CardContent className="p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-teal-400 text-[0.7rem] font-bold text-white">
                      {post.profiles.display_name.charAt(0).toUpperCase()}
                    </div>
                    <p className="text-xs font-semibold text-slate-900">
                      {post.profiles.display_name}
                    </p>
                  </div>
                  <p className="line-clamp-4 text-[0.75rem] text-slate-700">{post.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <BottomNav />
    </div>
  )
}

function DashboardStatChip(props: { label: string; value: number; icon: React.ReactNode; href: string }) {
  return (
    <Link href={props.href}>
      <motion.div
        whileHover={{ y: -4, scale: 1.02 }}
        className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3 text-xs text-slate-600 shadow-[0_14px_30px_rgba(148,163,184,0.55)] backdrop-blur-md"
      >
        <div>
          <p className="font-medium text-slate-700">{props.label}</p>
          <p className="mt-1 text-lg font-bold text-slate-900">{props.value}</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-teal-400 text-white shadow-md">
          {props.icon}
        </div>
      </motion.div>
    </Link>
  )
}

function QuickActionCard(props: { title: string; description: string; cta: string; href: string }) {
  return (
    <Link href={props.href}>
      <Card className="h-full border-none bg-white/80 shadow-[0_18px_40px_rgba(148,163,184,0.55)] backdrop-blur-md">
        <CardContent className="flex h-full flex-col justify-between p-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{props.title}</h2>
            <p className="mt-1 text-[0.75rem] text-slate-600">{props.description}</p>
          </div>
          <Button
            variant="ghost"
            className="mt-3 justify-start px-0 text-[0.75rem] font-semibold text-pink-600 hover:bg-transparent hover:text-pink-700"
          >
            {props.cta}
          </Button>
        </CardContent>
      </Card>
    </Link>
  )
}

function SectionHeader(props: { title: string; subtitle: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <h2 className="text-sm font-semibold text-slate-900">{props.title}</h2>
      <p className="text-[0.7rem] text-slate-500">{props.subtitle}</p>
    </div>
  )
}

function EmptyHint(props: { message: string; ctaLabel: string; href: string }) {
  return (
    <div className="mt-3 rounded-2xl bg-white/70 p-4 text-xs text-slate-600 shadow-[0_14px_30px_rgba(148,163,184,0.45)] backdrop-blur-md">
      <p>{props.message}</p>
      <Link
        href={props.href}
        className="mt-1 inline-flex items-center text-[0.7rem] font-semibold text-pink-600 hover:underline"
      >
        {props.ctaLabel}
      </Link>
    </div>
  )
}


