import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { HiHeart, HiMail, HiCamera, HiMapPin, HiShare, HiClock } from "react-icons/hi"

export default function Home() {
  const features = [
    {
      icon: HiHeart,
      title: "Beautiful Templates",
      description: "Choose from professionally designed wedding invitation templates"
    },
    {
      icon: HiMail,
      title: "RSVP Management",
      description: "Collect guest responses with automated notifications"
    },
    {
      icon: HiCamera,
      title: "Photo Gallery",
      description: "Share your special moments with beautiful photo galleries"
    },
    {
      icon: HiMapPin,
      title: "Location Maps",
      description: "Help guests find your venue with integrated Google Maps"
    },
    {
      icon: HiShare,
      title: "Easy Sharing",
      description: "Share your invitation via WhatsApp, social media, or email"
    },
    {
      icon: HiClock,
      title: "Countdown Timer",
      description: "Build excitement with a countdown to your special day"
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <HiHeart className="h-8 w-8 text-pink-600" />
            <span className="text-2xl font-bold text-gray-900">Wedding SaaS</span>
          </div>
          <div className="space-x-4">
            <Link href="/auth/signin">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/auth/signin">
              <Button>Get Started</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Create Beautiful
          <span className="text-pink-600 block">Digital Wedding Invitations</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Design stunning wedding invitations in minutes. Include RSVP, photo galleries, 
          location maps, and more. Perfect for modern couples.
        </p>
        <div className="space-x-4">
          <Link href="/auth/signin">
            <Button size="lg" className="bg-pink-600 hover:bg-pink-700">
              Start Creating Free
            </Button>
          </Link>
          <Button size="lg" variant="outline">
            View Examples
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Everything You Need for Your Perfect Invitation
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <Icon className="h-12 w-12 text-pink-600 mx-auto mb-4" />
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-pink-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Create Your Dream Invitation?
          </h2>
          <p className="text-xl mb-8 text-pink-100">
            Join thousands of couples who have created beautiful digital invitations with us.
          </p>
          <Link href="/auth/signin">
            <Button size="lg" variant="outline" className="bg-white text-pink-600 hover:bg-gray-100">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <HiHeart className="h-6 w-6 text-pink-600" />
              <span className="text-xl font-bold">Wedding SaaS</span>
            </div>
            <p className="text-gray-400">
              © 2025 Wedding SaaS. Made with ❤️ for couples everywhere.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
