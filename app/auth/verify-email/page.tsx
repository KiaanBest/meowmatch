import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-orange-50 via-pink-50 to-teal-50 p-6">
      <div className="w-full max-w-sm">
        <Card className="border-none shadow-xl">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto mb-2 text-6xl">📧</div>
            <CardTitle className="text-2xl font-bold text-pink-600">Check Your Email</CardTitle>
            <CardDescription className="text-base">We've sent you a verification link</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-gray-600">
              Please check your email and click the verification link to activate your account.
            </p>
            <Button asChild className="w-full bg-pink-500 hover:bg-pink-600 text-white">
              <Link href="/auth/login">Back to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
