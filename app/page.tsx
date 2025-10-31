'use client'

import { useState, useEffect, Suspense, useMemo } from 'react'
import { WallPanelsLoading } from '@/components/loading/wall-panels-loading'
import { database } from '@/lib/firebase'
import { ref, onValue } from 'firebase/database'
import type { Product, Category } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ProductCard } from '@/components/products/product-card'
import { PremiumHero } from '@/components/hero/premium-hero'
import { SakarniStainerCard } from '@/components/products/sakarni-stainer-card'
import { Search, Filter, Package, ShoppingBag, Users, Star, ArrowRight, Truck, ShieldCheck, Award, Clock, HeartHandshake, Zap, CheckCircle, Phone } from 'lucide-react'
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel'

// Using shared types from @/types

// Internal helper to read query params inside Suspense
const CategoryQueryReader = ({ onCategory }: { onCategory: (c: string) => void }) => {
  const sp = useSearchParams()
  useEffect(() => {
    try {
      const cat = (sp.get('category') || '').trim()
      if (cat) onCategory(cat)
    } catch (e) {
      console.error('Error reading category query:', e)
    }
  }, [sp, onCategory])
  return null
}

// Main page component wrapped with dynamic import and no SSR
const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showWallPanelsLoading, setShowWallPanelsLoading] = useState(false)
  

  // Randomly group products: 4 cards x 4 products each (up to 16 total)
  const randomGroups = useMemo(() => {
    try {
      if (!products || products.length === 0) return [] as Product[][]
      const arr = [...products]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
      const selected = arr.slice(0, Math.min(16, arr.length))
      const groups: Product[][] = []
      const groupCount = Math.min(4, Math.ceil(selected.length / 4))
      for (let i = 0; i < groupCount; i++) {
        groups.push(selected.slice(i * 4, i * 4 + 4))
      }
      return groups
    } catch (e) {
      console.error('Error creating random groups:', e)
      return [] as Product[][]
    }
  }, [products])

  useEffect(() => {
    console.log('Setting up Firebase listeners...')
    try {
      // Load products
      const productsRef = ref(database, 'products')
      console.log('Listening to products at path:', productsRef.toString())
      const unsubscribeProducts = onValue(productsRef, (snapshot) => {
        try {
          console.log('Products data received:', snapshot.exists() ? 'data exists' : 'no data')
          const data = snapshot.val()
          console.log('Products data:', data)
          if (data) {
            const productList = Object.entries(data)
              .map(([id, product]: [string, any]) => ({
                id,
                ...product,
                name: product?.name || '',
                description: product?.description || '',
                category: product?.category || '',
                price: product?.price || 0,
                stock: product?.stock || 0,
                imageUrl: product?.imageUrl || '',
                sellerId: product?.sellerId || '',
                sellerName: product?.sellerName || '',
                colors: product?.colors || [],
                sizes: product?.sizes || [],
                createdAt: product?.createdAt || Date.now()
              }))
              .filter(product => product.name && product.category) // Filter out invalid products
              .sort((a, b) => b.createdAt - a.createdAt)
            
            setProducts(productList)
            setFilteredProducts(productList)
          } else {
            setProducts([])
            setFilteredProducts([])
          }
        } catch (err) {
          console.error('Error processing products:', err)
          setError('Failed to load products')
        }
      }, (error) => {
        console.error('Firebase products error:', error)
        setError('Failed to connect to database')
      })

      // Load categories
      const categoriesRef = ref(database, 'categories')
      const unsubscribeCategories = onValue(categoriesRef, (snapshot) => {
        try {
          const data = snapshot.val()
          if (data) {
            const categoryList = Object.entries(data)
              .map(([id, category]: [string, any]) => ({
                id,
                name: category?.name || '',
                description: category?.description || '',
                imageUrl: category?.imageUrl || ''
              }))
              .filter(category => category.name) // Filter out invalid categories
            
            setCategories(categoryList)
          } else {
            setCategories([])
          }
        } catch (err) {
          console.error('Error processing categories:', err)
        } finally {
          setLoading(false)
        }
      }, (error) => {
        console.error('Firebase categories error:', error)
        setLoading(false)
      })

      return () => {
        unsubscribeProducts()
        unsubscribeCategories()
      }
    } catch (err) {
      console.error('Error setting up Firebase listeners:', err)
      setError('Failed to initialize app')
      setLoading(false)
    }
  }, [])
 

  useEffect(() => {
    try {
      let filtered = [...products]

      // Filter by category
      if (selectedCategory && selectedCategory !== 'all') {
        filtered = filtered.filter(product => {
          const productCategory = (product?.category || '').toLowerCase()
          const selectedCat = (selectedCategory || '').toLowerCase()
          
          // Handle wall panel variations
          if (selectedCat.includes('wall panel')) {
            return productCategory.includes('wall panel')
          }
          
          return productCategory === selectedCat
        })
      }

      // Filter by search term
      if (searchTerm && searchTerm.trim()) {
        const searchLower = searchTerm.toLowerCase().trim()
        filtered = filtered.filter(product => {
          const name = (product?.name || '').toLowerCase()
          const description = (product?.description || '').toLowerCase()
          const category = (product?.category || '').toLowerCase()
          const sellerName = (product?.sellerName || '').toLowerCase()
          
          return name.includes(searchLower) || 
                 description.includes(searchLower) || 
                 category.includes(searchLower) ||
                 sellerName.includes(searchLower)
        })
      }

      setFilteredProducts(filtered)
    } catch (err) {
      console.error('Error filtering products:', err)
      setFilteredProducts(products)
    }
  }, [products, searchTerm, selectedCategory])

  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName)
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCategory('all')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  const handleWallPanelsLoadingComplete = (productId: string) => {
    setShowWallPanelsLoading(false)
    window.location.href = `/products/${productId}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {showWallPanelsLoading && (
        <WallPanelsLoading onComplete={() => handleWallPanelsLoadingComplete('')} />
      )}
      
      <Suspense fallback={null}>
        <CategoryQueryReader onCategory={(c) => setSelectedCategory(c)} />
      </Suspense>
      
      {/* Premium Hero Section */}
      <PremiumHero />

      <div className="space-y-8">
        {/* Random Products Grid */}
      <div className="relative mt-6 md:mt-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {randomGroups.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {randomGroups.slice(0, 4).map((group, idx) => (
                <Card key={idx} className="overflow-hidden shadow-2xl border-0">
                  <CardContent className="p-3">
                    <div className="grid grid-cols-2 gap-3">
                      {group.map((p, i) => {
                        const img = (Array.isArray((p as any).images) && (p as any).images.length > 0)
                          ? (p as any).images[0]
                          : (p.imageUrl || '/placeholder.svg')
                        const id = p?.id || ''
                        return (
                          <Link key={`${id}-${i}`} href={id ? `/products/${id}` : '#'} className="block">
                            <div className="relative w-full" style={{ paddingTop: '100%' }}>
                              <img
                                src={img}
                                alt={p?.name || 'Product'}
                                className="absolute inset-1 md:inset-2 object-contain bg-white rounded"
                              />
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Search Bar (relocated below cards) */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white rounded-lg shadow-xl p-1 flex">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && searchTerm.trim()) {
                  window.location.href = `/search?q=${encodeURIComponent(searchTerm.trim())}`
                }
              }}
              className="pl-10 pr-4 py-5 text-base border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
          <Button 
            size="lg" 
            className="px-6 py-5 text-base bg-orange-600 hover:bg-orange-700 text-white"
            onClick={() => {
              if (searchTerm.trim()) {
                window.location.href = `/search?q=${encodeURIComponent(searchTerm.trim())}`
              } else {
                clearFilters()
              }
            }}
          >
            {searchTerm.trim() ? 'Search' : 'Clear'}
          </Button>
        </div>

        {/* Quick category pills */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          <Button
            variant="outline"
            onClick={() => handleCategorySelect('all')}
            className={`h-8 px-3 rounded-full ${selectedCategory === 'all' ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-white'}`}
          >
            All
          </Button>
          {categories.slice(0, 6).map((cat) => (
            <Button
              key={cat.id}
              variant="outline"
              onClick={() => handleCategorySelect(cat.name)}
              className={`h-8 px-3 rounded-full ${selectedCategory === cat.name ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-white'}`}
            >
              {cat.name}
            </Button>
          ))}
        </div>
      </div>

        {/* Streamlined Stats Section */}
        <div className="relative bg-gradient-to-r from-orange-600 to-orange-500 border-b border-orange-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
            <div className="grid grid-cols-3 gap-3 sm:gap-4 md:gap-6">
              {/* Products Stat */}
              <div className="flex items-center justify-center gap-2 group">
                <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-sm rounded-lg group-hover:bg-white/30 transition-all">
                  <Package className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <div>
                  <p className="text-base sm:text-xl md:text-2xl font-bold text-white">{products.length}+</p>
                  <p className="text-[10px] sm:text-xs text-white/80">Products</p>
                </div>
              </div>
              
              {/* Customers Stat */}
              <div className="flex items-center justify-center gap-2 group">
                <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-sm rounded-lg group-hover:bg-white/30 transition-all">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                </div>
                <div>
                  <p className="text-base sm:text-xl md:text-2xl font-bold text-white">5000+</p>
                  <p className="text-[10px] sm:text-xs text-white/80">Customers</p>
                </div>
              </div>
              
              {/* Rating Stat */}
              <div className="flex items-center justify-center gap-2 group">
                <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-white/20 backdrop-blur-sm rounded-lg group-hover:bg-white/30 transition-all">
                  <Star className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-300 fill-yellow-300" />
                </div>
                <div>
                  <p className="text-base sm:text-xl md:text-2xl font-bold text-white">4.8★</p>
                  <p className="text-[10px] sm:text-xs text-white/80">Rating</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Categories Section with Premium Design */}
        {categories.length > 0 && (
          <div id="categories" className="mb-12 relative">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-full blur-3xl opacity-30 -z-10"></div>
            
            {/* Section Header */}
            <div className="text-center mb-8 md:mb-10">
              <div className="inline-block mb-3">
                <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-1.5 text-xs font-semibold shadow-md">
                  ✨ EXPLORE OUR COLLECTION
                </Badge>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-3 md:mb-4 leading-tight">
                Shop by <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">Category</span>
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed px-4">
                Browse our extensive range of <span className="font-semibold text-orange-600">premium construction materials</span> from trusted brands
              </p>
              
              {/* Quick Stats */}
              <div className="flex items-center justify-center gap-6 mt-4 md:mt-6 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-gray-600 font-medium">{categories.length}+ Categories</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-orange-600" />
                  <span className="text-gray-600 font-medium">Premium Quality</span>
                </div>
                <div className="hidden sm:flex items-center gap-2">
                  <Truck className="h-4 w-4 text-blue-600" />
                  <span className="text-gray-600 font-medium">Fast Delivery</span>
                </div>
              </div>
            </div>
            
            {/* Categories Carousel */}
            <div className="relative group/carousel">
              {/* Gradient Overlays for better carousel navigation visibility */}
              <div className="absolute left-0 top-0 bottom-0 w-12 md:w-20 bg-gradient-to-r from-gray-50 to-transparent z-10 pointer-events-none opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute right-0 top-0 bottom-0 w-12 md:w-20 bg-gradient-to-l from-gray-50 to-transparent z-10 pointer-events-none opacity-0 group-hover/carousel:opacity-100 transition-opacity duration-300"></div>
              
              <Carousel
                opts={{ align: 'start', dragFree: true, slidesToScroll: 1, loop: true }}
                className="w-full"
              >
                <CarouselContent className="-ml-2 md:-ml-4">
                  {/* All Products Card */}
                  <CarouselItem className="pl-2 md:pl-4 basis-1/3 sm:basis-1/4 md:basis-1/6 lg:basis-1/8">
                    <Card
                      className={`group/card cursor-pointer transition-all duration-700 hover:shadow-[0_20px_50px_rgba(251,146,60,0.3)] hover:-translate-y-4 border-2 relative overflow-hidden rounded-3xl ${
                        selectedCategory === 'all' 
                          ? 'ring-4 ring-orange-500 bg-gradient-to-br from-orange-50 via-orange-100 to-orange-50 border-orange-500 shadow-[0_20px_50px_rgba(251,146,60,0.4)] scale-105' 
                          : 'border-gray-200 hover:border-orange-400 bg-white hover:bg-gradient-to-br hover:from-orange-50 hover:via-white hover:to-orange-50'
                      }`}
                      onClick={() => handleCategorySelect('all')}
                    >
                      {/* Multiple Shimmer Effects */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000"></div>
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-purple-500/5 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700"></div>
                      
                      {/* Floating Particles Effect */}
                      <div className="absolute top-2 right-2 w-16 h-16 bg-orange-300/20 rounded-full blur-2xl opacity-0 group-hover/card:opacity-100 group-hover/card:animate-pulse transition-opacity duration-500"></div>
                      <div className="absolute bottom-2 left-2 w-12 h-12 bg-purple-300/20 rounded-full blur-xl opacity-0 group-hover/card:opacity-100 group-hover/card:animate-pulse transition-opacity duration-500" style={{ animationDelay: '200ms' }}></div>
                      
                      {/* Special Badge */}
                      <div className="absolute top-2 right-2 z-20 opacity-0 group-hover/card:opacity-100 transition-all duration-500 transform translate-y-2 group-hover/card:translate-y-0">
                        <Badge className="bg-gradient-to-r from-purple-400 to-purple-600 text-white text-[8px] sm:text-[10px] px-2 py-0.5 font-bold shadow-lg">
                          🔥 All
                        </Badge>
                      </div>
                      
                      <CardContent className="p-4 sm:p-5 text-center relative z-10">
                        <div className="relative mb-3">
                          <div className={`relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl mx-auto flex items-center justify-center transition-all duration-700 group-hover/card:scale-[1.15] group-hover/card:rotate-[15deg] shadow-lg group-hover/card:shadow-2xl border-2 border-transparent ${
                            selectedCategory === 'all' 
                              ? 'bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 shadow-orange-300 border-orange-300' 
                              : 'bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 group-hover/card:from-orange-400 group-hover/card:via-orange-500 group-hover/card:to-orange-600 group-hover/card:shadow-orange-300 group-hover/card:border-orange-200'
                          }`}>
                            {selectedCategory === 'all' && (
                              <div className="absolute inset-0 bg-orange-400 rounded-2xl animate-ping opacity-30"></div>
                            )}
                            {/* Icon Glow */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                            
                            <Package className={`h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 transition-all duration-500 relative z-10 group-hover/card:rotate-12 ${
                              selectedCategory === 'all' ? 'text-white drop-shadow-lg' : 'text-gray-600 group-hover/card:text-white group-hover/card:drop-shadow-lg'
                            }`} />
                            
                            {/* Sparkle Effect */}
                            <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-0 group-hover/card:opacity-100 group-hover/card:animate-ping"></div>
                            <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-yellow-300 rounded-full opacity-0 group-hover/card:opacity-100 group-hover/card:animate-ping" style={{ animationDelay: '100ms' }}></div>
                          </div>
                        </div>
                        
                        {/* Text Content */}
                        <div className="space-y-1">
                          <p className={`font-extrabold text-xs sm:text-sm md:text-base truncate transition-all duration-500 ${
                            selectedCategory === 'all' ? 'text-orange-700 scale-105' : 'text-gray-800 group-hover/card:text-orange-700 group-hover/card:scale-105'
                          }`}>
                            All Products
                          </p>
                          <p className="text-[10px] sm:text-xs text-gray-500 group-hover/card:text-orange-600 transition-all duration-500 font-medium">
                            View Everything
                          </p>
                          
                          {/* Total Count Badge */}
                          <div className="pt-2 opacity-0 group-hover/card:opacity-100 transition-all duration-500 transform translate-y-2 group-hover/card:translate-y-0">
                            <Badge className="bg-gradient-to-r from-green-100 to-green-200 text-green-700 text-[10px] px-2 py-0.5 font-semibold shadow-sm">
                              {products.length} total items
                            </Badge>
                          </div>
                        </div>
                        
                        {selectedCategory === 'all' && (
                          <Badge className="mt-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white text-xs px-3 py-1 shadow-lg animate-pulse border-2 border-orange-300">
                            ✓ Active Now
                          </Badge>
                        )}
                      </CardContent>
                      
                      {/* Bottom Glow Line */}
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                    </Card>
                  </CarouselItem>
                  
                  {/* Category Cards */}
                  {categories.map((category, index) => (
                    <CarouselItem
                      key={category.id}
                      className="pl-2 md:pl-4 basis-1/3 sm:basis-1/4 md:basis-1/6 lg:basis-1/8"
                    >
                      <Link href={`/categories?category=${encodeURIComponent(category.name)}`}>
                        <Card
                          className={`group/card cursor-pointer transition-all duration-700 hover:shadow-[0_20px_50px_rgba(251,146,60,0.3)] hover:-translate-y-4 border-2 relative overflow-hidden rounded-3xl ${
                            selectedCategory === category.name 
                              ? 'ring-4 ring-orange-500 bg-gradient-to-br from-orange-50 via-orange-100 to-orange-50 border-orange-500 shadow-[0_20px_50px_rgba(251,146,60,0.4)] scale-105' 
                              : 'border-gray-200 hover:border-orange-400 bg-white hover:bg-gradient-to-br hover:from-orange-50 hover:via-white hover:to-orange-50'
                          }`}
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          {/* Multiple Shimmer Effects */}
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000"></div>
                          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-purple-500/5 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700"></div>
                          
                          {/* Floating Particles Effect */}
                          <div className="absolute top-2 right-2 w-16 h-16 bg-orange-300/20 rounded-full blur-2xl opacity-0 group-hover/card:opacity-100 group-hover/card:animate-pulse transition-opacity duration-500"></div>
                          <div className="absolute bottom-2 left-2 w-12 h-12 bg-purple-300/20 rounded-full blur-xl opacity-0 group-hover/card:opacity-100 group-hover/card:animate-pulse transition-opacity duration-500" style={{ animationDelay: '200ms' }}></div>
                          
                          {/* Premium Badge for Featured Categories */}
                          {index < 3 && (
                            <div className="absolute top-2 right-2 z-20 opacity-0 group-hover/card:opacity-100 transition-all duration-500 transform translate-y-2 group-hover/card:translate-y-0">
                              <Badge className="bg-gradient-to-r from-amber-400 to-amber-600 text-white text-[8px] sm:text-[10px] px-2 py-0.5 font-bold shadow-lg">
                                ⭐ Popular
                              </Badge>
                            </div>
                          )}
                          
                          <CardContent className="p-4 sm:p-5 text-center relative z-10">
                            <div className="relative group/img mb-3">
                              {category.imageUrl ? (
                                <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl mx-auto overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-100 transition-all duration-700 group-hover/card:scale-[1.15] group-hover/card:rotate-[8deg] shadow-lg group-hover/card:shadow-2xl border-2 border-gray-100 group-hover/card:border-orange-200">
                                  {selectedCategory === category.name && (
                                    <div className="absolute inset-0 bg-orange-400 rounded-2xl animate-ping opacity-30 z-0"></div>
                                  )}
                                  {/* Glow Effect */}
                                  <div className="absolute inset-0 bg-gradient-to-br from-orange-400/30 to-purple-400/30 blur-md opacity-0 group-hover/card:opacity-70 transition-opacity duration-500"></div>
                                  
                                  <img
                                    src={category.imageUrl || "/placeholder.svg"}
                                    alt={category.name}
                                    className="relative w-full h-full object-contain p-2 transition-all duration-700 group-hover/card:scale-110 z-10 filter group-hover/card:brightness-110 group-hover/card:contrast-110"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-orange-500/30 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                                  
                                  {/* Sparkle Effect */}
                                  <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-0 group-hover/card:opacity-100 group-hover/card:animate-ping"></div>
                                  <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-yellow-300 rounded-full opacity-0 group-hover/card:opacity-100 group-hover/card:animate-ping" style={{ animationDelay: '100ms' }}></div>
                                </div>
                              ) : (
                                <div className={`relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-2xl mx-auto flex items-center justify-center transition-all duration-700 group-hover/card:scale-[1.15] group-hover/card:rotate-[15deg] shadow-lg group-hover/card:shadow-2xl border-2 border-transparent ${
                                  selectedCategory === category.name 
                                    ? 'bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 shadow-orange-300 border-orange-300' 
                                    : 'bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 group-hover/card:from-orange-400 group-hover/card:via-orange-500 group-hover/card:to-orange-600 group-hover/card:shadow-orange-300 group-hover/card:border-orange-200'
                                }`}>
                                  {selectedCategory === category.name && (
                                    <div className="absolute inset-0 bg-orange-400 rounded-2xl animate-ping opacity-30"></div>
                                  )}
                                  {/* Icon Glow */}
                                  <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-2xl opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                                  
                                  <Package className={`h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 transition-all duration-500 relative z-10 group-hover/card:rotate-12 ${
                                    selectedCategory === category.name ? 'text-white drop-shadow-lg' : 'text-gray-600 group-hover/card:text-white group-hover/card:drop-shadow-lg'
                                  }`} />
                                </div>
                              )}
                            </div>
                            
                            {/* Text Content */}
                            <div className="space-y-1">
                              <p className={`font-extrabold text-xs sm:text-sm md:text-base truncate transition-all duration-500 ${
                                selectedCategory === category.name ? 'text-orange-700 scale-105' : 'text-gray-800 group-hover/card:text-orange-700 group-hover/card:scale-105'
                              }`}>
                                {category.name}
                              </p>
                              {category.description && (
                                <p className="text-[10px] sm:text-xs text-gray-500 truncate group-hover/card:text-orange-600 transition-all duration-500 font-medium">
                                  {category.description.substring(0, 20)}{category.description.length > 20 ? '...' : ''}
                                </p>
                              )}
                              
                              {/* Product Count Badge */}
                              <div className="pt-2 opacity-0 group-hover/card:opacity-100 transition-all duration-500 transform translate-y-2 group-hover/card:translate-y-0">
                                <Badge className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 text-[10px] px-2 py-0.5 font-semibold shadow-sm">
                                  {products.filter(p => p.category === category.name).length} items
                                </Badge>
                              </div>
                            </div>
                            
                            {selectedCategory === category.name && (
                              <Badge className="mt-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white text-xs px-3 py-1 shadow-lg animate-pulse border-2 border-orange-300">
                                ✓ Active Now
                              </Badge>
                            )}
                          </CardContent>
                          
                          {/* Bottom Glow Line */}
                          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
                        </Card>
                      </Link>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-2 top-1/2 -translate-y-1/2 z-20 bg-white/95 backdrop-blur-md hover:bg-white shadow-xl hover:shadow-2xl border-2 border-orange-300 hover:border-orange-500 text-orange-600 hover:text-orange-700 hover:scale-125 transition-all duration-500 w-10 h-10 md:w-14 md:h-14 rounded-2xl group/prev" />
                <CarouselNext className="right-2 top-1/2 -translate-y-1/2 z-20 bg-white/95 backdrop-blur-md hover:bg-white shadow-xl hover:shadow-2xl border-2 border-orange-300 hover:border-orange-500 text-orange-600 hover:text-orange-700 hover:scale-125 transition-all duration-500 w-10 h-10 md:w-14 md:h-14 rounded-2xl group/next" />
              </Carousel>
            </div>
            
            {/* View All Categories Link */}
            <div className="text-center mt-6 md:mt-8">
              <Link href="/categories">
                <Button 
                  variant="outline" 
                  className="group border-2 border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                >
                  View All Categories
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Featured Product - Sakarni Universal Stainer */}
        <div className="mb-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Product</h2>
              <p className="text-gray-600">Discover our premium color solutions</p>
            </div>
            <SakarniStainerCard />
          </div>
        </div>

        {/* Enhanced Products Section with Premium Design */}
        <div className="mb-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Section Header with Enhanced Design */}
            <div className="relative mb-8 md:mb-10">
              {/* Background Decoration */}
              <div className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-br from-orange-200 to-transparent rounded-full blur-3xl opacity-30"></div>
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-br from-purple-200 to-transparent rounded-full blur-3xl opacity-30"></div>
              
              <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 mb-3">
                    <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-1.5 text-xs font-bold shadow-lg animate-pulse">
                      {selectedCategory === 'all' ? '🏪 ALL CATEGORIES' : `🎯 ${selectedCategory.toUpperCase()}`}
                    </Badge>
                    {filteredProducts.length > 0 && (
                      <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 text-xs font-bold shadow-md">
                        ✓ {filteredProducts.length} Available
                      </Badge>
                    )}
                  </div>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-3 leading-tight">
                    {selectedCategory === 'all' ? (
                      <>
                        Products by <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">Category</span>
                      </>
                    ) : (
                      <>
                        <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent">{selectedCategory}</span> Collection
                      </>
                    )}
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 text-sm sm:text-base">
                    <p className="text-gray-600 font-medium flex items-center gap-2">
                      <Package className="h-4 w-4 text-orange-600" />
                      <span className="text-orange-600 font-bold text-lg">{filteredProducts.length}</span> product{filteredProducts.length !== 1 ? 's' : ''}
                      {searchTerm && (
                        <span className="ml-2">
                          for <span className="font-semibold text-orange-600">"{searchTerm}"</span>
                        </span>
                      )}
                    </p>
                    {filteredProducts.length > 0 && (
                      <div className="flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-green-700 font-semibold text-sm">Available Now</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {(searchTerm || selectedCategory !== 'all') && (
                  <Button 
                    variant="outline" 
                    onClick={clearFilters}
                    className="group border-2 border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  >
                    <Package className="mr-2 h-4 w-4 group-hover:rotate-12 transition-transform" />
                    Clear Filters
                  </Button>
                )}
              </div>
              
              {/* Enhanced Decorative Elements */}
              <div className="flex items-center gap-3 mb-4">
                <div className="h-1 bg-gradient-to-r from-orange-600 via-orange-400 to-orange-200 rounded-full w-32 sm:w-48"></div>
                <div className="h-1 bg-gradient-to-r from-orange-200 via-purple-200 to-transparent rounded-full flex-1"></div>
              </div>
              
              {/* Premium Features Showcase - Enhanced Design */}
              {filteredProducts.length > 0 && (
                <div className="relative mt-8">
                  {/* Background Effects */}
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-50 via-purple-50 to-orange-50 rounded-3xl blur-2xl opacity-30"></div>
                  
                  <div className="relative bg-white/60 backdrop-blur-xl rounded-3xl p-6 md:p-8 border-2 border-orange-200/50 shadow-2xl overflow-hidden">
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-300/20 to-transparent rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-300/20 to-transparent rounded-full blur-2xl"></div>
                    
                    {/* Section Title */}
                    <div className="relative z-10 text-center mb-6">
                      <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-1.5 text-xs font-bold shadow-lg mb-3">
                        ✨ WHY CHOOSE US
                      </Badge>
                      <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-2">
                        Your <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Trusted Partner</span>
                      </h3>
                      <p className="text-sm text-gray-600 max-w-2xl mx-auto">Experience premium quality with unmatched service</p>
                    </div>
                    
                    {/* Premium Feature Cards Grid */}
                    <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                      {/* Fast Delivery Card */}
                      <div className="group relative bg-gradient-to-br from-blue-50 via-white to-blue-50 rounded-2xl p-4 md:p-6 border-2 border-blue-200/50 hover:border-blue-400 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/20 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="absolute top-2 right-2 w-16 h-16 bg-blue-300/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500"></div>
                        
                        <div className="relative z-10">
                          <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-3 md:mb-4">
                            <Truck className="h-6 w-6 md:h-7 md:w-7 text-white drop-shadow-lg" />
                          </div>
                          <h4 className="text-sm md:text-base font-extrabold text-blue-900 mb-1 group-hover:text-blue-700 transition-colors">Fast Delivery</h4>
                          <p className="text-xs text-blue-700/80 leading-relaxed">Quick & reliable shipping nationwide</p>
                          <div className="mt-3 flex items-center gap-2">
                            <div className="h-1 flex-1 bg-blue-200 rounded-full overflow-hidden">
                              <div className="h-full w-4/5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"></div>
                            </div>
                            <span className="text-xs font-bold text-blue-600">Fast</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Verified Card */}
                      <div className="group relative bg-gradient-to-br from-green-50 via-white to-green-50 rounded-2xl p-4 md:p-6 border-2 border-green-200/50 hover:border-green-400 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-green-500/20 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="absolute top-2 right-2 w-16 h-16 bg-green-300/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500"></div>
                        
                        <div className="relative z-10">
                          <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-3 md:mb-4">
                            <ShieldCheck className="h-6 w-6 md:h-7 md:w-7 text-white drop-shadow-lg" />
                          </div>
                          <h4 className="text-sm md:text-base font-extrabold text-green-900 mb-1 group-hover:text-green-700 transition-colors">Verified</h4>
                          <p className="text-xs text-green-700/80 leading-relaxed">100% authentic & quality assured</p>
                          <div className="mt-3 flex items-center gap-2">
                            <div className="h-1 flex-1 bg-green-200 rounded-full overflow-hidden">
                              <div className="h-full w-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"></div>
                            </div>
                            <span className="text-xs font-bold text-green-600">✓</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Premium Card */}
                      <div className="group relative bg-gradient-to-br from-purple-50 via-white to-purple-50 rounded-2xl p-4 md:p-6 border-2 border-purple-200/50 hover:border-purple-400 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/20 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="absolute top-2 right-2 w-16 h-16 bg-purple-300/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500"></div>
                        
                        <div className="relative z-10">
                          <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-3 md:mb-4">
                            <Award className="h-6 w-6 md:h-7 md:w-7 text-white drop-shadow-lg" />
                          </div>
                          <h4 className="text-sm md:text-base font-extrabold text-purple-900 mb-1 group-hover:text-purple-700 transition-colors">Premium</h4>
                          <p className="text-xs text-purple-700/80 leading-relaxed">Top-tier products & brands only</p>
                          <div className="mt-3 flex items-center gap-2">
                            <div className="h-1 flex-1 bg-purple-200 rounded-full overflow-hidden">
                              <div className="h-full w-11/12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full"></div>
                            </div>
                            <span className="text-xs font-bold text-purple-600">⭐</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* 4.8+ Rated Card */}
                      <div className="group relative bg-gradient-to-br from-orange-50 via-white to-orange-50 rounded-2xl p-4 md:p-6 border-2 border-orange-200/50 hover:border-orange-400 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-orange-500/20 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="absolute top-2 right-2 w-16 h-16 bg-orange-300/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500"></div>
                        
                        <div className="relative z-10">
                          <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-3 md:mb-4">
                            <Star className="h-6 w-6 md:h-7 md:w-7 text-white fill-white drop-shadow-lg" />
                          </div>
                          <h4 className="text-sm md:text-base font-extrabold text-orange-900 mb-1 group-hover:text-orange-700 transition-colors">4.8+ Rated</h4>
                          <p className="text-xs text-orange-700/80 leading-relaxed">Loved by 10,000+ customers</p>
                          <div className="mt-3 flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="h-2.5 w-2.5 md:h-3 md:w-3 fill-orange-500 text-orange-500" />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

          {selectedCategory === 'all' && !searchTerm ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {categories.map((cat, index) => {
                const catProducts = products.filter(
                  (p) => (p.category || '').trim().toLowerCase() === (cat.name || '').trim().toLowerCase()
                )
                if (catProducts.length === 0) return null
                return (
                  <Card 
                    key={cat.id} 
                    className="group overflow-hidden border-2 border-gray-200 hover:border-orange-400 hover:shadow-[0_25px_50px_rgba(251,146,60,0.25)] transition-all duration-700 hover:-translate-y-4 bg-gradient-to-br from-white via-gray-50 to-white relative rounded-2xl"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    {/* Multiple Shimmer Effects */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    
                    {/* Floating Glow Effect */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-orange-300/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 group-hover:animate-pulse transition-opacity duration-500"></div>
                    
                    {/* Premium Badge */}
                    {index < 3 && (
                      <div className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-x-2 group-hover:translate-x-0">
                        <Badge className="bg-gradient-to-r from-amber-400 to-amber-600 text-white text-xs font-bold shadow-lg px-3 py-1">
                          ⭐ Trending
                        </Badge>
                      </div>
                    )}
                    
                    {/* Category Header with Enhanced Design */}
                    <div className="relative flex items-center justify-between p-5 md:p-6 bg-gradient-to-br from-orange-50 via-white to-orange-50 border-b-2 border-orange-100 group-hover:from-orange-100 group-hover:via-orange-50 group-hover:to-orange-100 transition-all duration-500">
                      <div className="flex items-center gap-4">
                        {cat.imageUrl ? (
                          <div className="relative w-14 h-14 md:w-16 md:h-16 rounded-2xl overflow-hidden bg-white shadow-lg group-hover:shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 border-2 border-orange-100 group-hover:border-orange-300">
                            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                            <img
                              src={cat.imageUrl}
                              alt={cat.name}
                              className="relative w-full h-full object-contain p-2 transition-all duration-700 group-hover:scale-110 filter group-hover:brightness-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-orange-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          </div>
                        ) : (
                          <div className="w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 border-2 border-orange-400">
                            <Package className="h-7 w-7 md:h-8 md:w-8 text-white drop-shadow-lg" />
                          </div>
                        )}
                        <div>
                          <h3 className="text-lg md:text-xl font-extrabold text-gray-900 group-hover:text-orange-600 transition-colors duration-300 mb-1">{cat.name}</h3>
                          <div className="flex items-center gap-2">
                            <p className="text-xs md:text-sm text-gray-500 font-semibold">{catProducts.length} Products</p>
                            <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                              <span className="text-xs text-gray-600 font-medium">4.8</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleCategorySelect(cat.name)}
                        className="group/btn hover:bg-orange-100 hover:text-orange-700 font-bold px-4 py-2 rounded-xl transition-all duration-300 hover:scale-110 shadow-sm hover:shadow-md"
                      >
                        <span className="hidden sm:inline">View All</span>
                        <ArrowRight className="h-4 w-4 sm:ml-1 group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                    
                    {/* Products Grid with Enhanced Cards */}
                    <CardContent className="p-5 md:p-6">
                      <div className="grid grid-cols-2 gap-3 md:gap-4">
                        {catProducts.slice(0, 4).map((product, idx) => (
                          <div 
                            key={product.id} 
                            className="group/product relative overflow-hidden rounded-2xl bg-white border-2 border-gray-100 hover:border-orange-300 shadow-sm hover:shadow-2xl transition-all duration-700 hover:-translate-y-3"
                            style={{ animationDelay: `${idx * 50}ms` }}
                          >
                            {/* Product Shimmer */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-200/20 to-transparent -translate-x-full group-hover/product:translate-x-full transition-transform duration-1000"></div>
                            
                            {/* Product Badge */}
                            {idx === 0 && (
                              <div className="absolute top-2 left-2 z-10">
                                <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-bold shadow-md px-2 py-1">
                                  🔥 Top
                                </Badge>
                              </div>
                            )}
                            
                            <ProductCard product={product} compact square />
                          </div>
                        ))}
                      </div>
                      
                      {/* View More Link */}
                      {catProducts.length > 4 && (
                        <div className="mt-4 text-center">
                          <button
                            onClick={() => handleCategorySelect(cat.name)}
                            className="text-sm font-semibold text-orange-600 hover:text-orange-700 flex items-center justify-center gap-1 mx-auto group/more transition-colors duration-300"
                          >
                            <span>+{catProducts.length - 4} more products</span>
                            <ArrowRight className="h-3 w-3 group-hover/more:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      )}
                    </CardContent>
                    
                    {/* Category Footer with Enhanced Stats */}
                    <div className="relative px-5 md:px-6 py-4 bg-gradient-to-r from-gray-50 via-orange-50 to-gray-50 border-t-2 border-gray-100 group-hover:from-orange-50 group-hover:via-orange-100 group-hover:to-orange-50 transition-all duration-500">
                      <div className="flex items-center justify-between text-xs md:text-sm">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5 text-green-700 bg-green-100 px-2 py-1 rounded-full">
                            <CheckCircle className="h-3 w-3" />
                            <span className="font-semibold">Quality</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
                            <Truck className="h-3 w-3" />
                            <span className="font-semibold">Fast Ship</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-orange-600 font-bold">
                          <Star className="h-4 w-4 fill-orange-500" />
                          <span>4.8+</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Bottom Glow Line */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </Card>
                )
              })}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="relative text-center py-16 md:py-24 bg-gradient-to-br from-gray-50 via-white to-orange-50 rounded-3xl border-2 border-dashed border-gray-300">
              {/* Background Decoration */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-orange-200 rounded-full blur-3xl opacity-20"></div>
              
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full mb-6 shadow-lg">
                  <ShoppingBag className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">No Products Found</h3>
                <p className="text-base md:text-lg text-gray-600 mb-6 max-w-md mx-auto">
                  {searchTerm || selectedCategory !== 'all' 
                    ? 'Try adjusting your search criteria or browse all categories' 
                    : 'No products available at the moment. Check back soon!'
                  }
                </p>
                {(searchTerm || selectedCategory !== 'all') && (
                  <Button 
                    onClick={clearFilters}
                    className="bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white px-8 py-3 rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                  >
                    <Package className="mr-2 h-5 w-5" />
                    Browse All Products
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div>
              {/* Products Stats Bar */}
              <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 via-white to-orange-50 rounded-xl border-2 border-orange-100">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-semibold text-gray-700">In Stock</span>
                    </div>
                    <div className="h-4 w-px bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-semibold text-gray-700">Fast Delivery</span>
                    </div>
                    <div className="h-4 w-px bg-gray-300"></div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-semibold text-gray-700">Quality Assured</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    <span className="text-sm font-bold text-gray-900">4.8+ Rated</span>
                  </div>
                </div>
              </div>
              
              {/* Enhanced Products Grid with Premium Desktop Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {filteredProducts.map((product, index) => (
                  <div 
                    key={product.id}
                    className="group/prodcard relative overflow-hidden rounded-2xl md:rounded-3xl bg-gradient-to-br from-white via-gray-50/50 to-white border-2 border-gray-100 hover:border-orange-300 md:hover:border-orange-400 shadow-md hover:shadow-2xl md:hover:shadow-[0_25px_60px_rgba(251,146,60,0.3)] transition-all duration-700 hover:-translate-y-2 md:hover:-translate-y-4 md:hover:scale-[1.02]"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    {/* Desktop Premium Background Effects */}
                    <div className="hidden md:block absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-purple-500/5 opacity-0 group-hover/prodcard:opacity-100 transition-opacity duration-700"></div>
                    <div className="hidden md:block absolute -top-8 -right-8 w-32 h-32 bg-orange-300/20 rounded-full blur-2xl opacity-0 group-hover/prodcard:opacity-100 group-hover/prodcard:animate-pulse transition-opacity duration-500"></div>
                    <div className="hidden md:block absolute -bottom-8 -left-8 w-24 h-24 bg-purple-300/20 rounded-full blur-xl opacity-0 group-hover/prodcard:opacity-100 group-hover/prodcard:animate-pulse transition-opacity duration-500" style={{ animationDelay: '150ms' }}></div>
                    
                    {/* Enhanced Shimmer Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 md:via-white/50 to-transparent -translate-x-full group-hover/prodcard:translate-x-full transition-transform duration-1000 z-10"></div>
                    <div className="hidden md:block absolute inset-0 bg-gradient-to-br from-orange-200/10 via-transparent to-orange-200/10 -translate-x-full group-hover/prodcard:translate-x-full transition-transform duration-1200 z-10" style={{ transitionDelay: '100ms' }}></div>
                    
                    {/* Premium Badges */}
                    {index < 6 && (
                      <div className="absolute top-2 md:top-3 right-2 md:right-3 z-20 opacity-100 md:opacity-0 md:group-hover/prodcard:opacity-100 transition-all duration-500 transform translate-x-0 md:translate-x-2 md:group-hover/prodcard:translate-x-0">
                        <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white text-[10px] md:text-xs font-bold shadow-lg px-2 py-0.5 md:px-3 md:py-1">
                          {index === 0 ? '🔥 Top' : index === 1 ? '⭐ Hot' : '✨'}
                        </Badge>
                      </div>
                    )}
                    
                    {/* Stock Badge for Desktop */}
                    <div className="hidden md:block absolute top-2 left-2 z-20 opacity-0 group-hover/prodcard:opacity-100 transition-all duration-500 transform -translate-x-2 group-hover/prodcard:translate-x-0">
                      <div className="flex items-center gap-1.5 bg-gradient-to-r from-green-500/90 to-green-600/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-lg">
                        <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                        <span>In Stock</span>
                      </div>
                    </div>
                    
                    {/* Desktop: Enhanced Card Container */}
                    <div className="relative">
                      <ProductCard product={product} compact square />
                    </div>
                    
                    {/* Desktop: Bottom Gradient Glow */}
                    <div className="hidden md:block absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-0 group-hover/prodcard:opacity-100 transition-opacity duration-500"></div>
                    
                    {/* Desktop: Side Glow Effects */}
                    <div className="hidden md:block absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b from-transparent via-orange-400 to-transparent opacity-0 group-hover/prodcard:opacity-60 transition-opacity duration-500"></div>
                    <div className="hidden md:block absolute top-0 bottom-0 right-0 w-1 bg-gradient-to-b from-transparent via-purple-400 to-transparent opacity-0 group-hover/prodcard:opacity-60 transition-opacity duration-500"></div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Wall Panels Banner Section */}
        {products.length > 0 && (
          <div className="bg-gradient-to-br from-orange-50 via-white to-orange-50 rounded-xl md:rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg border border-orange-100 mb-8">
            {/* Wall Panels Banner */}
            <div className="mb-6 md:mb-8 group cursor-pointer overflow-hidden rounded-lg md:rounded-xl">
              <img
                src="/wall.png"
                alt="Great Range of Wall Panels - Shree Karni Home Solutions"
                className="w-full h-auto rounded-lg md:rounded-xl shadow-lg transition-all duration-700 ease-in-out transform group-hover:scale-105 group-hover:shadow-2xl filter grayscale group-hover:grayscale-0"
              />
            </div>
            {/* Extra image below banner */}
            <div className="overflow-hidden rounded-lg md:rounded-xl">
              <img
                src="/asdds.png"
                alt="Shri Karni Home Solutions additional banner"
                className="w-full h-auto rounded-lg md:rounded-xl shadow-md"
                loading="lazy"
              />
            </div>
          </div>
        )}

        {/* Wall Panels Products Section */}
        <div className="mb-8">

          {(() => {
            const wallPanelProducts = products.filter(
              (p) => (p.category || '').toLowerCase().includes('wall panel')
            )
            
            if (wallPanelProducts.length === 0) {
              return (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <Package className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Wall Panels Coming Soon</h3>
                  <p className="text-gray-600">We're adding new wall panel products to our collection</p>
                </div>
              )
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wallPanelProducts.slice(0, 12).map((product) => (
                  <div key={product.id} className="group relative">
                    {/* Luxury Card Container */}
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-gray-50 to-white shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 border border-gray-100">
                      {/* Premium Badge */}
                      <div className="absolute top-3 left-3 z-10">
                        <div className="bg-gradient-to-r from-amber-400 to-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                          PREMIUM
                        </div>
                      </div>
                      
                      {/* Image Container with Luxury Effects */}
                      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
                        {/* Decorative Background Pattern */}
                        <div className="absolute inset-0 opacity-10">
                          <div className="absolute top-4 left-4 w-8 h-8 bg-amber-300 rounded-full blur-lg"></div>
                          <div className="absolute bottom-4 right-4 w-6 h-6 bg-amber-400 rounded-full blur-md"></div>
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-amber-200 rounded-full blur-xl"></div>
                        </div>
                        
                        {/* Product Image */}
                        <img
                          src={Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : product.imageUrl || '/placeholder.svg'}
                          alt={product.name}
                          className="relative z-10 w-full h-full object-contain transition-all duration-700 group-hover:scale-110 filter group-hover:brightness-110 p-2"
                        />
                        
                        {/* Luxury Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        
                        {/* Floating Action Button */}
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                          <div className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      
                      {/* Luxury Content Section */}
                      <div className="p-4 bg-gradient-to-br from-white to-gray-50">
                        {/* Product Name */}
                        <h3 className="font-bold text-gray-900 text-sm mb-2 line-clamp-2 group-hover:text-amber-700 transition-colors duration-300">
                          {product.name}
                        </h3>
                        
                        {/* Price with Luxury Styling */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className="text-lg font-bold bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text text-transparent">
                              ₹{product.price?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center text-amber-500">
                            {[...Array(5)].map((_, i) => (
                              <svg key={i} className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                              </svg>
                            ))}
                          </div>
                        </div>
                        
                        {/* Luxury Features */}
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                          <span className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                            In Stock
                          </span>
                          <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-medium">
                            Premium Quality
                          </span>
                        </div>
                        
                        {/* Luxury CTA Button */}
                        <button 
                          onClick={() => {
                            setShowWallPanelsLoading(true)
                            setTimeout(() => {
                              setShowWallPanelsLoading(false)
                              window.location.href = `/products/${product.id}`
                            }, 3000)
                          }}
                          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm"
                        >
                          View Details
                        </button>
                      </div>
                      
                      {/* Luxury Border Glow */}
                      <div className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-amber-400/20 via-transparent to-amber-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                    </div>
                  </div>
                ))}
              </div>
            )
          })()}

          {(() => {
            const wallPanelProducts = products.filter(
              (p) => (p.category || '').toLowerCase().includes('wall panel')
            )
            
            if (wallPanelProducts.length > 12) {
              return (
                <div className="text-center mt-6">
                  <Link href="/categories?category=wall panels">
                    <Button 
                      size="lg" 
                      className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      View All Wall Panels
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              )
            }
            return null
          })()}
        </div>

        {/* Enhanced Why Choose Us Section - Mobile Optimized */}
        {products.length > 0 && (
          <div className="relative bg-gradient-to-br from-orange-50 via-white to-orange-50 rounded-xl md:rounded-2xl p-4 sm:p-6 md:p-8 shadow-2xl border border-orange-200 overflow-hidden">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-200 rounded-full blur-3xl opacity-20 -z-0"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-200 rounded-full blur-3xl opacity-20 -z-0"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-6 md:mb-10">
                <div className="inline-block mb-3 md:mb-4">
                  <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-1 text-xs font-semibold">
                    ⭐ TRUSTED BY THOUSANDS
                  </Badge>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-gray-900 mb-2 md:mb-4 leading-tight">
                  Why Choose <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Shri Karni</span>?
                </h2>
                <p className="text-sm sm:text-base md:text-xl text-gray-600 max-w-3xl mx-auto px-2 leading-relaxed">
                  Your trusted partner for premium construction materials and exceptional service
                </p>
              </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-6 md:mb-10">
              {/* Quality Products */}
              <div className="group text-center p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-200 hover:border-orange-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <Award className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">Premium Quality</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed hidden sm:block mb-3">
                    Finest materials from certified manufacturers
                  </p>
                  <div className="inline-flex items-center justify-center mt-2 sm:mt-3 bg-orange-100 px-3 py-1.5 rounded-full text-orange-700 group-hover:bg-orange-200 transition-colors duration-300">
                    <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                    <span className="text-xs sm:text-sm font-semibold">ISO Certified</span>
                  </div>
                </div>
              </div>

              {/* Expert Support */}
              <div className="group text-center p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-200 hover:border-blue-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <HeartHandshake className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">Expert Guidance</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed hidden sm:block mb-3">
                    Personalized consultation & support
                  </p>
                  <div className="inline-flex items-center justify-center mt-2 sm:mt-3 bg-blue-100 px-3 py-1.5 rounded-full text-blue-700 group-hover:bg-blue-200 transition-colors duration-300">
                    <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                    <span className="text-xs sm:text-sm font-semibold">24/7 Support</span>
                  </div>
                </div>
              </div>

              {/* Best Prices */}
              <div className="group text-center p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-200 hover:border-green-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-green-500 via-green-600 to-green-700 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <Star className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors duration-300">Best Prices</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed hidden sm:block mb-3">
                    Competitive pricing & flexible payments
                  </p>
                  <div className="inline-flex items-center justify-center mt-2 sm:mt-3 bg-green-100 px-3 py-1.5 rounded-full text-green-700 group-hover:bg-green-200 transition-colors duration-300">
                    <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                    <span className="text-xs sm:text-sm font-semibold">Best Price</span>
                  </div>
                </div>
              </div>

              {/* Fast Delivery */}
              <div className="group text-center p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-200 hover:border-purple-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-purple-500 via-purple-600 to-purple-700 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <Truck className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors duration-300">Fast Delivery</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed hidden sm:block mb-3">
                    Quick delivery with real-time tracking
                  </p>
                  <div className="inline-flex items-center justify-center mt-2 sm:mt-3 bg-purple-100 px-3 py-1.5 rounded-full text-purple-700 group-hover:bg-purple-200 transition-colors duration-300">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                    <span className="text-xs sm:text-sm font-semibold">Same Day</span>
                  </div>
                </div>
              </div>

              {/* Trusted Brand */}
              <div className="group text-center p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-200 hover:border-indigo-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-indigo-500 via-indigo-600 to-indigo-700 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <ShieldCheck className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors duration-300">Trusted Brand</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed hidden sm:block mb-3">
                    Over a decade of excellence
                  </p>
                  <div className="inline-flex items-center justify-center mt-2 sm:mt-3 bg-indigo-100 px-3 py-1.5 rounded-full text-indigo-700 group-hover:bg-indigo-200 transition-colors duration-300">
                    <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                    <span className="text-xs sm:text-sm font-semibold">10K+ Customers</span>
                  </div>
                </div>
              </div>

              {/* Innovation */}
              <div className="group text-center p-4 sm:p-5 md:p-6 rounded-xl md:rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-200 hover:border-yellow-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-lg">
                    <Zap className="h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 text-white" />
                  </div>
                  <h3 className="text-sm sm:text-base md:text-xl font-bold text-gray-900 mb-2 group-hover:text-yellow-600 transition-colors duration-300">Innovation</h3>
                  <p className="text-xs sm:text-sm md:text-base text-gray-600 leading-relaxed hidden sm:block mb-3">
                    Latest tech & eco-friendly solutions
                  </p>
                  <div className="inline-flex items-center justify-center mt-2 sm:mt-3 bg-yellow-100 px-3 py-1.5 rounded-full text-yellow-700 group-hover:bg-yellow-200 transition-colors duration-300">
                    <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-1.5" />
                    <span className="text-xs sm:text-sm font-semibold">Eco-Friendly</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Call to Action - Mobile Optimized */}
            <div className="relative text-center bg-gradient-to-br from-white via-orange-50 to-white rounded-2xl md:rounded-3xl p-6 sm:p-8 md:p-12 shadow-2xl border-2 border-orange-300 overflow-hidden group">
              {/* Animated Background Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-orange-400/10 via-yellow-400/10 to-orange-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              
              <div className="relative z-10">
                {/* Decorative Icon */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-xl animate-pulse">
                  <Star className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                </div>
                
                <h3 className="text-xl sm:text-2xl md:text-4xl font-extrabold text-gray-900 mb-3 md:mb-5 leading-tight">
                  Ready to Start Your <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Project</span>?
                </h3>
                <p className="text-sm sm:text-base md:text-lg text-gray-700 mb-6 md:mb-8 max-w-2xl mx-auto px-2 leading-relaxed">
                  Join <span className="font-bold text-orange-600">10,000+</span> satisfied customers who trust Shri Karni for quality and excellence
                </p>
                
                {/* Customer Trust Indicators */}
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-6 md:mb-8">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-orange-200 border-2 border-white flex items-center justify-center text-xs font-bold text-orange-700">A</div>
                      <div className="w-8 h-8 rounded-full bg-blue-200 border-2 border-white flex items-center justify-center text-xs font-bold text-blue-700">B</div>
                      <div className="w-8 h-8 rounded-full bg-green-200 border-2 border-white flex items-center justify-center text-xs font-bold text-green-700">C</div>
                    </div>
                    <span className="text-xs sm:text-sm text-gray-600 font-medium">10K+ Happy Clients</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 sm:h-5 sm:w-5 fill-yellow-500 text-yellow-500" />
                    ))}
                    <span className="text-xs sm:text-sm text-gray-600 font-medium ml-1">4.9/5.0</span>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
                  <Button 
                    size="lg"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="group bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white px-8 sm:px-10 py-3 sm:py-4 rounded-xl font-bold shadow-xl hover:shadow-2xl transition-all duration-300 text-sm sm:text-base transform hover:scale-105"
                  >
                    Browse Products
                    <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="group border-2 border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white px-8 sm:px-10 py-3 sm:py-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 text-sm sm:text-base transform hover:scale-105"
                  >
                    Contact Expert
                    <Phone className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover:rotate-12 transition-transform" />
                  </Button>
                </div>
                
                {/* Trust Badges */}
                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-6 sm:mt-8">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-green-600" />
                    <span className="text-xs sm:text-sm text-gray-600 font-medium">Secure Payments</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-blue-600" />
                    <span className="text-xs sm:text-sm text-gray-600 font-medium">Fast Shipping</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-orange-600" />
                    <span className="text-xs sm:text-sm text-gray-600 font-medium">Quality Assured</span>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* Wall Panels Products Section */}
        <div className="mb-8">

          {(() => {
            const wallPanelProducts = products.filter(
              (p) => (p.category || '').toLowerCase().includes('wall panel')
            )
            
            if (wallPanelProducts.length === 0) {
              return (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    <Package className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Wall Panels Coming Soon</h3>
                  <p className="text-gray-600">We're adding new wall panel products to our collection</p>
                </div>
              )
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wallPanelProducts.slice(0, 12).map((product) => (
                  <div key={product.id} className="group relative">
                    {/* Luxury Card Container */}
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-gray-50 to-white shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 border border-gray-100">
                      {/* Premium Badge */}
                      <div className="absolute top-3 left-3 z-10">
                        <div className="bg-gradient-to-r from-amber-400 to-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                          PREMIUM
                        </div>
                      </div>
                      
                      {/* Image Container with Luxury Effects */}
                      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
                        {/* Decorative Background Pattern */}
                        <div className="absolute inset-0 opacity-10">
                          <div className="absolute top-4 left-4 w-8 h-8 bg-amber-300 rounded-full blur-lg"></div>
                          <div className="absolute bottom-4 right-4 w-6 h-6 bg-amber-400 rounded-full blur-md"></div>
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-amber-200 rounded-full blur-xl"></div>
                        </div>
                        
                        {/* Product Image */}
                        <img
                          src={Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : product.imageUrl || '/placeholder.svg'}
                          alt={product.name}
                          className="relative z-10 w-full h-full object-contain transition-all duration-700 group-hover:scale-110 filter group-hover:brightness-110 p-2"
                        />
                        
                        {/* Luxury Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        
                        {/* Floating Action Button */}
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                          <div className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                            <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                      
                      {/* Luxury Content Section */}
                      <div className="p-4 bg-gradient-to-br from-white to-gray-50">
                        {/* Product Name */}
                        <h3 className="font-bold text-gray-900 text-sm mb-2 line-clamp-2 group-hover:text-amber-700 transition-colors duration-300">
                          {product.name}
                        </h3>
                        
                        {/* Price with Luxury Styling */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className="text-lg font-bold bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text text-transparent">
                              ₹{product.price?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center text-amber-500">
                            {[...Array(5)].map((_, i) => (
                              <svg key={i} className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                              </svg>
                            ))}
                          </div>
                        </div>
                        
                        {/* Luxury Features */}
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                          <span className="flex items-center">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                            In Stock
                          </span>
                          <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-medium">
                            Premium Quality
                          </span>
                        </div>
                        
                        {/* Luxury CTA Button */}
                        <button 
                          onClick={() => {
                            setShowWallPanelsLoading(true)
                            setTimeout(() => {
                              setShowWallPanelsLoading(false)
                              window.location.href = `/products/${product.id}`
                            }, 3000)
                          }}
                          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm"
                        >
                          View Details
                        </button>
                      </div>
                      
                      {/* Luxury Border Glow */}
                      <div className="absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r from-amber-400/20 via-transparent to-amber-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                    </div>
                  </div>
                ))}
              </div>
            )
          })()}

          {(() => {
            const wallPanelProducts = products.filter(
              (p) => (p.category || '').toLowerCase().includes('wall panel')
            )
            
            if (wallPanelProducts.length > 12) {
              return (
                <div className="text-center mt-6">
                  <Link href="/categories?category=wall panels">
                    <Button 
                      size="lg" 
                      className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      View All Wall Panels
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              )
            }
            return null
          })()}
        </div>
      </div>
    </div>
  )
}

// Export the main page component
export default HomePage
