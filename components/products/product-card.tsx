'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/hooks/use-auth'
import { useCart } from '@/contexts/cart-context'
import { ShoppingCart, Package, User, Palette, Ruler, Heart, Star } from 'lucide-react'
import type { Product } from '@/types'

interface ProductCardProps {
  product: Product
  showSellerActions?: boolean
  onEdit?: (product: Product) => void
  onDelete?: (productId: string) => void
  compact?: boolean
  square?: boolean
}

export function ProductCard({ product, compact = false, square = false }: ProductCardProps) {
  const { user, userData } = useAuth()
  const { addToCart } = useCart()
  const router = useRouter()
  const [isAdding, setIsAdding] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [wishlisted, setWishlisted] = useState(false)

  const handleAddToCart = async () => {
    // Check if user is authenticated and is a customer
    if (!user || !userData) {
      router.push('/customer/login')
      return
    }

    if (userData.role !== 'customer') {
      alert('Only customers can add items to cart')
      return
    }

    if ((product?.stock || 0) <= 0) {
      alert('Product is out of stock')
      return
    }

    setIsAdding(true)
    try {
      addToCart(
        {
          productId: product?.id || '',
          name: product?.name || 'Unknown Product',
          price: product?.price || 0,
          image: (product?.images && product.images.length > 0) ? product.images[0] : (product?.imageUrl || ''),
          sellerId: product?.sellerId || '',
          sellerName: product?.sellerName || 'Unknown Seller',
        },
        1
      )
    } catch (error) {
      console.error('Error adding to cart:', error)
      alert('Failed to add item to cart')
    } finally {
      setIsAdding(false)
    }
  }

  // Safe property access with fallbacks
  const productName = product?.name || 'Unknown Product'
  const productDescription = product?.description || 'No description available'
  const productPrice = product?.price || 0
  const productCategory = product?.category || 'Uncategorized'
  const productImageUrl = product?.imageUrl || ''
  const productSellerName = product?.sellerName || 'Unknown Seller'
  const productStock = product?.stock || 0
  const productColors = product?.colors || []
  const productSizes = product?.sizes || []
  const productId = product?.id || ''
  const images = (product?.images && product.images.length > 0)
    ? product.images
    : (productImageUrl ? [productImageUrl] : [])
  const isNew = typeof product?.createdAt === 'number' && (Date.now() - product.createdAt) < (14 * 24 * 60 * 60 * 1000)

  // Optional/extended fields for richer UI (fallback-safe)
  const mrp: number = (product as any)?.mrp || 0
  const hasDiscount = mrp > productPrice && productPrice > 0
  const discountPercent = hasDiscount ? Math.round(((mrp - productPrice) / mrp) * 100) : 0
  const rating: number | null = typeof (product as any)?.rating === 'number' ? (product as any).rating : null
  const reviewsCount: number | null = typeof (product as any)?.reviewsCount === 'number' ? (product as any).reviewsCount : null

  // Wishlist persistence (localStorage)
  useEffect(() => {
    if (typeof window !== 'undefined' && productId) {
      try {
        const arr = JSON.parse(localStorage.getItem('wishlist') || '[]')
        setWishlisted(Array.isArray(arr) && arr.includes(productId))
      } catch {}
    }
  }, [productId])

  const toggleWishlist = (e: any) => {
    e.preventDefault()
    e.stopPropagation()
    if (typeof window === 'undefined' || !productId) return
    try {
      const arr = JSON.parse(localStorage.getItem('wishlist') || '[]')
      let next = Array.isArray(arr) ? arr : []
      if (wishlisted) {
        next = next.filter((id: string) => id !== productId)
      } else {
        if (!next.includes(productId)) next.push(productId)
      }
      localStorage.setItem('wishlist', JSON.stringify(next))
      setWishlisted(!wishlisted)
    } catch {
      // no-op
    }
  }

  // Compact card: image + title only (supports square thumbnail) - Enhanced for Desktop
  if (compact) {
    if (square) {
      return (
        <Card className="h-full flex flex-col hover:shadow-lg md:hover:shadow-xl transition-all duration-500 border-0 bg-transparent md:bg-white/50 md:backdrop-blur-sm">
          <Link href={productId ? `/products/${productId}` : '#'} className="block group/link">
            {/* Enhanced Image Container for Desktop */}
            <div className="relative bg-white md:bg-gradient-to-br md:from-gray-50 md:via-white md:to-gray-50 rounded-t-lg md:rounded-t-2xl overflow-hidden">
              {/* Desktop: Floating Glow Effect */}
              <div className="hidden md:block absolute inset-0 bg-gradient-to-br from-orange-400/20 to-purple-400/20 blur-md opacity-0 group-hover/link:opacity-50 transition-opacity duration-500 z-0"></div>
              
              <div className="relative w-full" style={{ paddingTop: '100%' }}>
                {images.length > 0 ? (
                  <img
                    src={images[0] || "/placeholder.svg"}
                    alt={productName}
                    className="absolute inset-0 h-full w-full object-contain p-2 md:p-3 rounded-t-lg transition-all duration-700 group-hover/link:scale-110 md:group-hover/link:scale-[1.15] filter group-hover/link:brightness-105 md:group-hover/link:brightness-110 md:group-hover/link:contrast-105 z-10"
                    onError={(e) => {
                      const target = (e.target as HTMLImageElement)
                      target.style.display = 'none'
                      const next = (target.parentElement?.querySelector('[data-fallback]') as HTMLElement | null)
                      next && next.classList.remove('hidden')
                    }}
                  />
                ) : null}
                <div
                  data-fallback
                  className={`absolute inset-0 bg-gray-100 rounded-t-lg flex items-center justify-center ${images.length > 0 ? 'hidden' : ''}`}
                >
                  <Package className="h-10 w-10 text-gray-400" />
                </div>
                
                {/* Desktop: Image Overlay Effect */}
                <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover/link:opacity-100 transition-opacity duration-500 z-10"></div>
                
                {/* Desktop: Quick View Icon */}
                <div className="hidden md:flex absolute bottom-2 right-2 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center shadow-lg opacity-0 group-hover/link:opacity-100 transition-all duration-300 transform translate-y-2 group-hover/link:translate-y-0 z-20 hover:scale-110 hover:bg-white">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              </div>
            </div>
            
            {/* Enhanced Content Section */}
            <CardContent className="p-2 md:p-3 bg-transparent md:bg-gradient-to-br md:from-white md:to-gray-50/50 rounded-b-lg md:rounded-b-2xl">
              {/* Product Name with Enhanced Typography */}
              <h3 className="font-medium md:font-semibold text-xs md:text-sm line-clamp-2 text-gray-800 md:text-gray-900 group-hover/link:text-orange-600 md:group-hover/link:text-orange-700 transition-colors duration-300 mb-1 md:mb-2 leading-tight">
                {productName}
              </h3>
              
              {/* Price Section with Enhanced Styling */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1 md:gap-1.5">
                  <span className="text-sm md:text-base font-semibold md:font-bold text-orange-600 md:bg-gradient-to-r md:from-orange-600 md:to-orange-700 md:bg-clip-text md:text-transparent group-hover/link:scale-105 transition-transform duration-300">
                    ₹{productPrice.toLocaleString('en-IN')}
                  </span>
                  {hasDiscount && (
                    <span className="hidden md:inline text-xs text-gray-400 line-through">
                      ₹{mrp.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                
                {/* Desktop: Rating Stars */}
                {typeof rating === 'number' && (
                  <div className="hidden md:flex items-center gap-0.5">
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                    <span className="text-xs text-gray-600 font-medium">{rating.toFixed(1)}</span>
                  </div>
                )}
              </div>
              
              {/* Desktop: Additional Info */}
              <div className="hidden md:flex items-center justify-between mt-2 text-xs">
                <div className="flex items-center gap-1 text-gray-500">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full group-hover/link:animate-pulse"></div>
                  <span className="font-medium">Available</span>
                </div>
                {hasDiscount && (
                  <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white text-[10px] px-2 py-0.5 font-bold shadow-sm">
                    -{discountPercent}%
                  </Badge>
                )}
              </div>
              
              {/* Desktop: Hover Add to Cart Button */}
              <div className="hidden md:block opacity-0 group-hover/link:opacity-100 transition-all duration-300 transform translate-y-2 group-hover/link:translate-y-0 mt-2">
                <button 
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    handleAddToCart()
                  }}
                  disabled={productStock <= 0 || isAdding}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg transition-all duration-300 transform hover:scale-[1.02] shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                >
                  {isAdding ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-2 border-white border-t-transparent"></div>
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-3.5 w-3.5" />
                      <span>{productStock <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
                    </>
                  )}
                </button>
              </div>
            </CardContent>
          </Link>
        </Card>
      )
    }
    return (
      <Card className="h-full flex flex-col hover:shadow-md transition-shadow">
        <Link href={productId ? `/products/${productId}` : '#'} className="block">
          <div className="relative bg-white">
            {images.length > 0 ? (
              <img
                src={images[0] || "/placeholder.svg"}
                alt={productName}
                className="w-full h-44 sm:h-52 object-contain rounded-t-lg p-2"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  target.nextElementSibling?.classList.remove('hidden')
                }}
              />
            ) : null}
            <div className={`w-full h-44 sm:h-52 bg-gray-100 rounded-t-lg flex items-center justify-center ${images.length > 0 ? 'hidden' : ''}`}>
              <Package className="h-10 w-10 text-gray-400" />
            </div>
          </div>
          <CardContent className="p-3">
            <h3 className="font-medium text-sm line-clamp-2 text-center">
              {productName}
            </h3>
            <div className="mt-1 text-sm font-semibold text-orange-600 text-center">
              ₹{productPrice.toLocaleString('en-IN')}
            </div>
          </CardContent>
        </Link>
      </Card>
    )
  }

  return (
    <Card className="h-full flex flex-col hover:shadow-lg transition-shadow">
      <div className="relative group">
        <Link href={productId ? `/products/${productId}` : '#'}>
          {images.length > 0 ? (
            <img
              src={images[activeImage] || "/placeholder.svg"}
              alt={productName}
              className="w-full h-48 object-cover rounded-t-lg transition-transform duration-300 group-hover:scale-[1.03]"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
                target.nextElementSibling?.classList.remove('hidden')
              }}
            />
          ) : null}

          {/* Fallback placeholder */}
          <div className={`w-full h-48 bg-gray-100 rounded-t-lg flex items-center justify-center ${images.length > 0 ? 'hidden' : ''}`}>
            <Package className="h-12 w-12 text-gray-400" />
          </div>
        </Link>

        {productStock <= 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-t-lg">
            <Badge variant="destructive" className="text-white">
              Out of Stock
            </Badge>
          </div>
        )}

        {hasDiscount && (
          <Badge className="absolute top-2 left-2 bg-red-600 hover:bg-red-600">
            -{discountPercent}%
          </Badge>
        )}

        {isNew && (
          <Badge className={`absolute ${hasDiscount ? 'top-10' : 'top-2'} left-2 bg-green-600 hover:bg-green-600`}>
            New
          </Badge>
        )}

        <Badge className="absolute top-2 right-2 bg-orange-500 hover:bg-orange-500">
          {productCategory}
        </Badge>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={(e) => toggleWishlist(e)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute bottom-2 right-2 h-9 w-9 rounded-full bg-white/90 backdrop-blur shadow hover:bg-white flex items-center justify-center"
        >
          <Heart className={`h-5 w-5 ${wishlisted ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} />
        </button>
      </div>

      {images.length > 1 && (
        <div className="px-3 py-2 flex gap-2 overflow-x-auto">
          {images.slice(0, 5).map((img, idx) => (
            <button
              key={idx}
              aria-label={`Preview ${idx + 1}`}
              onMouseEnter={() => setActiveImage(idx)}
              onClick={() => setActiveImage(idx)}
              className={`h-12 w-12 rounded-md overflow-hidden border ${idx === activeImage ? 'border-orange-500' : 'border-transparent'}`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
          {images.length > 5 && (
            <div className="h-12 w-12 rounded-md border flex items-center justify-center text-xs text-gray-500">
              +{images.length - 5}
            </div>
          )}
        </div>
      )}

      <CardContent className="flex-1 p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">
          <Link href={productId ? `/products/${productId}` : '#'} className="hover:text-orange-600">
            {productName}
          </Link>
        </h3>
        
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {productDescription}
        </p>

        {/* Rating (if available) */}
        {typeof rating === 'number' && (
          <div className="flex items-center gap-1 mb-3">
            {[0,1,2,3,4].map((i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < Math.round(rating) ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
              />
            ))}
            <span className="text-sm text-gray-600 ml-1">{rating.toFixed(1)}{reviewsCount ? ` (${reviewsCount})` : ''}</span>
          </div>
        )}

        <div className="flex items-center text-sm text-gray-500 mb-3">
          <User className="h-4 w-4 mr-1" />
          <span>{productSellerName}</span>
        </div>

        {/* Colors and Sizes */}
        <div className="space-y-2 mb-3">
          {productColors.length > 0 && (
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-gray-400" />
              <div className="flex gap-1 flex-wrap">
                {productColors.slice(0, 3).map((color, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {color}
                  </Badge>
                ))}
                {productColors.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{productColors.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          )}

          {productSizes.length > 0 && (
            <div className="flex items-center gap-2">
              <Ruler className="h-4 w-4 text-gray-400" />
              <div className="flex gap-1 flex-wrap">
                {productSizes.slice(0, 3).map((size, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {size}
                  </Badge>
                ))}
                {productSizes.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{productSizes.length - 3}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-orange-600">
              ₹{productPrice.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
            )}
            {hasDiscount && (
              <Badge className="bg-green-600 hover:bg-green-600 text-white">-{discountPercent}%</Badge>
            )}
          </div>
          <span className="text-sm text-gray-500">Stock: {productStock}</span>
        </div>
        {productStock > 0 && productStock <= 5 && (
          <div className="mt-2 text-xs text-red-600">
            Hurry! Only {productStock} left.
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <div className="flex gap-2 w-full">
          <Button
            onClick={handleAddToCart}
            disabled={productStock <= 0 || isAdding}
            className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300"
          >
            {isAdding ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Adding...
              </div>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-2" />
                {productStock <= 0 ? 'Out of Stock' : 'Add to Cart'}
              </>
            )}
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => router.push(productId ? `/products/${productId}` : '#')}
          >
            View
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
