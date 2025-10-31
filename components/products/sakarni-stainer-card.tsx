'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Droplets, Palette, Sparkles, Star, Award, Package } from 'lucide-react'
import Link from 'next/link'

export const SakarniStainerCard = () => {
  return (
    <Card className="group/stainer overflow-hidden shadow-2xl border-0 bg-gradient-to-br from-white via-orange-50/50 to-white hover:shadow-3xl transition-all duration-700 hover:-translate-y-2 relative">
      {/* Animated Background Decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-orange-300/20 to-yellow-300/20 rounded-full blur-3xl opacity-0 group-hover/stainer:opacity-100 transition-opacity duration-700 -z-0"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-purple-300/10 to-pink-300/10 rounded-full blur-3xl opacity-50 -z-0"></div>
      
      <CardContent className="p-0 relative z-10">
        <div className="flex flex-col lg:flex-row">
          {/* Image Section - Top on mobile, Left on desktop */}
          <div className="lg:w-1/2 relative bg-gradient-to-br from-white via-orange-50/30 to-white overflow-hidden">
            {/* Radial Gradient Background */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-700 group-hover/stainer:opacity-100 opacity-70"
              style={{
                background:
                  'radial-gradient(60% 60% at 50% 40%, rgba(251,146,60,0.2), transparent 70%)'
              }}
            />
            
            {/* Animated Color Dots - Hidden on mobile for performance */}
            <div className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-10 left-10 w-20 h-20 bg-red-400/30 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0s' }}></div>
              <div className="absolute top-20 right-16 w-16 h-16 bg-blue-400/30 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute bottom-20 left-20 w-24 h-24 bg-green-400/30 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-16 right-12 w-20 h-20 bg-yellow-400/30 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
            </div>

            <div className="relative z-10 flex items-center justify-center p-6 sm:p-8 lg:p-10">
              <div className="relative group/img">
                {/* Image Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 to-yellow-400/20 rounded-3xl blur-2xl opacity-0 group-hover/stainer:opacity-100 transition-opacity duration-700"></div>
                <img
                  src="/Gemini_Generated_Image_d3lqy4d3lqy4d3lq.png"
                  alt="Sakarni Universal Stainer"
                  className="relative w-full max-w-[280px] sm:max-w-xs lg:max-w-md h-auto object-contain transition-transform duration-700 group-hover/stainer:scale-110 group-hover/stainer:rotate-2"
                />
              </div>
            </div>

            {/* Badges - Optimized for mobile */}
            <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-10">
              <Badge className="bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-lg px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm font-bold">
                <Star className="h-3 w-3 mr-1 fill-white" />
                Premium
              </Badge>
            </div>
            
            <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-10">
              <Badge className="bg-gradient-to-r from-green-600 to-green-500 text-white shadow-lg px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm font-bold animate-pulse">
                <Award className="h-3 w-3 mr-1" />
                Best Seller
              </Badge>
            </div>
          </div>

          {/* Content Section - Bottom on mobile, Right on desktop */}
          <div className="lg:w-1/2 p-5 sm:p-6 lg:p-8 xl:p-10 bg-gradient-to-br from-white to-orange-50/20">
            {/* Header Section */}
            <div className="mb-4 sm:mb-5 lg:mb-6">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <span className="text-xs sm:text-sm text-gray-600 font-medium">(4.9/5.0)</span>
              </div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-extrabold text-gray-900 mb-2 sm:mb-3 leading-tight">
                Sakarni Universal <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Stainer</span>
              </h2>
              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                Premium quality color additive enriched with <span className="text-orange-600 font-bold">High Active Pigments</span>. Even a few drops can create vibrant, long-lasting shades that bring walls and surfaces to life.
              </p>
            </div>

            {/* Features - Strict 2x2 grid layout */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:gap-4 mb-5 sm:mb-6">
              <div className="group/feature rounded-lg sm:rounded-xl border-2 border-gray-200 bg-gradient-to-br from-white to-green-50/30 p-2.5 sm:p-3 lg:p-4 hover:border-green-300 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="flex flex-col items-center text-center gap-2 sm:gap-2.5">
                  <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 lg:h-12 lg:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md group-hover/feature:scale-110 transition-transform duration-300 flex-shrink-0">
                    <CheckCircle className="h-5 w-5 sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                  </span>
                  <div className="w-full">
                    <p className="font-bold text-gray-900 text-xs sm:text-sm lg:text-base mb-0.5 sm:mb-1">Super Vibrant Colors</p>
                    <p className="text-gray-600 text-[10px] sm:text-xs lg:text-sm leading-tight">Rich, bold shades that pop</p>
                  </div>
                </div>
              </div>
              
              <div className="group/feature rounded-lg sm:rounded-xl border-2 border-gray-200 bg-gradient-to-br from-white to-blue-50/30 p-2.5 sm:p-3 lg:p-4 hover:border-blue-300 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="flex flex-col items-center text-center gap-2 sm:gap-2.5">
                  <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 lg:h-12 lg:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-md group-hover/feature:scale-110 transition-transform duration-300 flex-shrink-0">
                    <Droplets className="h-5 w-5 sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                  </span>
                  <div className="w-full">
                    <p className="font-bold text-gray-900 text-xs sm:text-sm lg:text-base mb-0.5 sm:mb-1">High Mixability</p>
                    <p className="text-gray-600 text-[10px] sm:text-xs lg:text-sm leading-tight">Blends seamlessly with most paints</p>
                  </div>
                </div>
              </div>
              
              <div className="group/feature rounded-lg sm:rounded-xl border-2 border-gray-200 bg-gradient-to-br from-white to-purple-50/30 p-2.5 sm:p-3 lg:p-4 hover:border-purple-300 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="flex flex-col items-center text-center gap-2 sm:gap-2.5">
                  <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 lg:h-12 lg:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-md group-hover/feature:scale-110 transition-transform duration-300 flex-shrink-0">
                    <Palette className="h-5 w-5 sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                  </span>
                  <div className="w-full">
                    <p className="font-bold text-gray-900 text-xs sm:text-sm lg:text-base mb-0.5 sm:mb-1">Versatile Application</p>
                    <p className="text-gray-600 text-[10px] sm:text-xs lg:text-sm leading-tight">Works with emulsion, distemper, enamel</p>
                  </div>
                </div>
              </div>
              
              <div className="group/feature rounded-lg sm:rounded-xl border-2 border-gray-200 bg-gradient-to-br from-white to-yellow-50/30 p-2.5 sm:p-3 lg:p-4 hover:border-yellow-300 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="flex flex-col items-center text-center gap-2 sm:gap-2.5">
                  <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 lg:h-12 lg:w-12 items-center justify-center rounded-lg sm:rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 text-white shadow-md group-hover/feature:scale-110 transition-transform duration-300 flex-shrink-0">
                    <Sparkles className="h-5 w-5 sm:h-5 sm:w-5 lg:h-6 lg:w-6" />
                  </span>
                  <div className="w-full">
                    <p className="font-bold text-gray-900 text-xs sm:text-sm lg:text-base mb-0.5 sm:mb-1">Everlasting Shine</p>
                    <p className="text-gray-600 text-[10px] sm:text-xs lg:text-sm leading-tight">Smooth, durable, long‑lasting finish</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quote Box - Mobile optimized */}
            <div className="rounded-lg sm:rounded-xl bg-gradient-to-r from-orange-50 via-yellow-50 to-orange-50 border-2 border-orange-300 p-3.5 sm:p-4 lg:p-5 mb-4 sm:mb-5 lg:mb-6 relative overflow-hidden group/quote">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-400/10 to-yellow-400/10 opacity-0 group-hover/quote:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10 flex items-center justify-center gap-2">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 animate-pulse flex-shrink-0" />
                <p className="text-center font-bold text-orange-700 text-sm sm:text-base lg:text-lg">
                  "A Drop of Magic, A Burst of Color"
                </p>
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 animate-pulse flex-shrink-0" />
              </div>
            </div>

            {/* Pack Sizes - Mobile optimized */}
            <div className="mb-4 sm:mb-5 lg:mb-6 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-gradient-to-br from-gray-50 to-white border border-gray-200">
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <Package className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600 flex-shrink-0" />
                <p className="font-bold text-gray-900 text-sm sm:text-base">Available Pack Sizes</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-white border-2 border-orange-300 text-orange-700 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold hover:bg-orange-50 transition-colors cursor-pointer">50 ml</Badge>
                <Badge variant="outline" className="bg-white border-2 border-orange-300 text-orange-700 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold hover:bg-orange-50 transition-colors cursor-pointer">100 ml</Badge>
                <Badge variant="outline" className="bg-white border-2 border-orange-300 text-orange-700 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold hover:bg-orange-50 transition-colors cursor-pointer">200 ml</Badge>
              </div>
            </div>

            {/* Brand - Mobile optimized */}
            <div className="mb-4 sm:mb-5 lg:mb-6 p-3 sm:p-4 rounded-lg sm:rounded-xl bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200">
              <p className="font-semibold text-gray-700 text-xs sm:text-sm mb-1">Manufactured by</p>
              <p className="text-orange-600 font-extrabold text-base sm:text-lg lg:text-xl">Shri Karni Home Solutions</p>
            </div>

            {/* CTA Buttons - Mobile optimized with better touch targets */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/categories?category=stainers" className="flex-1">
                <Button className="group w-full bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white font-bold py-3 sm:py-3.5 text-sm sm:text-base rounded-lg sm:rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform active:scale-95 sm:hover:scale-105">
                  <Palette className="h-4 w-4 mr-2 group-hover:rotate-12 transition-transform" />
                  Shop Stainers
                </Button>
              </Link>
              <Link href="/contact" className="flex-1">
                <Button variant="outline" className="group w-full border-2 border-orange-600 text-orange-700 hover:bg-orange-600 hover:text-white font-bold py-3 sm:py-3.5 text-sm sm:text-base rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all duration-300 transform active:scale-95 sm:hover:scale-105">
                  <span className="group-hover:scale-110 transition-transform inline-block">💬</span>
                  <span className="ml-2">Get Quote</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
