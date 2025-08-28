'use client'

import { useState } from 'react'
import { useRequireAuth } from '@/hooks/use-auth'
import DashboardLayout from '@/components/dashboard/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  HiTemplate, 
  HiSearch, 
  HiHeart, 
  HiStar, 
  HiArrowLeft,
  HiEye
} from 'react-icons/hi'

// Mock templates data
const mockTemplates = [
  {
    id: '1',
    name: 'Classic Elegance',
    description: 'Timeless and sophisticated design with gold accents',
    category: 'wedding',
    thumbnail: '/template-1.jpg',
    isPremium: false,
    isPopular: true,
    tags: ['classic', 'elegant', 'gold']
  },
  {
    id: '2',
    name: 'Modern Minimalist',
    description: 'Clean and contemporary design with simple typography',
    category: 'wedding',
    thumbnail: '/template-2.jpg',
    isPremium: true,
    isPopular: false,
    tags: ['modern', 'minimalist', 'clean']
  },
  {
    id: '3',
    name: 'Floral Romance',
    description: 'Beautiful botanical elements with romantic color palette',
    category: 'wedding',
    thumbnail: '/template-3.jpg',
    isPremium: false,
    isPopular: true,
    tags: ['floral', 'romantic', 'botanical']
  }
]

const categories = [
  { id: 'all', name: 'All Templates' },
  { id: 'wedding', name: 'Wedding' },
  { id: 'engagement', name: 'Engagement' }
]

export default function NewInvitationPage() {
  const { isAuthenticated, isLoading } = useRequireAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [templates] = useState(mockTemplates)
  const router = useRouter()

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/invitations">
              <Button variant="outline" size="sm">
                <HiArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Choose a Template</h1>
              <p className="text-gray-600">Select a beautiful template to start creating your invitation</p>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Categories */}
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
              <CardHeader className="pb-3">
                <div className="relative">
                  {/* Template Preview */}
                  <div className="aspect-[3/4] bg-gradient-to-br from-pink-100 to-rose-200 rounded-lg mb-3 flex items-center justify-center relative overflow-hidden">
                    <HiTemplate className="h-16 w-16 text-pink-400" />
                    
                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col space-y-1">
                      {template.isPopular && (
                        <Badge className="bg-orange-500 text-white">
                          <HiStar className="mr-1 h-3 w-3" />
                          Popular
                        </Badge>
                      )}
                      {template.isPremium && (
                        <Badge className="bg-gradient-to-r from-amber-400 to-yellow-500 text-white">
                          <HiHeart className="mr-1 h-3 w-3" />
                          Premium
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {template.description}
                  </CardDescription>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                {/* Action Button */}
                <Link href={`/dashboard/invitations/new/${template.id}`}>
                  <Button 
                    className="w-full" 
                    variant={template.isPremium ? 'default' : 'outline'}
                  >
                    {template.isPremium ? 'Select Premium Template' : 'Select Template'}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}