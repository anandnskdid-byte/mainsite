'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { get, ref } from 'firebase/database'
import { database } from '@/lib/firebase'
import type { Product } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ShoppingCart, ChevronLeft, Package, User, Palette, Ruler, Star, Shield, Truck, CheckCircle, Heart, Share2, TrendingUp, Award } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { useCart } from '@/contexts/cart-context'

// Minimal Markdown -> HTML (safe subset) for description
function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function inlineFormat(str: string) {
  return str
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
}

function mdToHtml(md: string): string {
  const lines = md.replace(/\r\n?/g, '\n').split('\n')
  const out: string[] = []
  let inList = false
  for (const raw of lines) {
    const line = raw.trim()
    if (line.startsWith('### ')) {
      if (inList) { out.push('</ul>'); inList = false }
      out.push(`<h3>${inlineFormat(escapeHtml(line.slice(4)))}</h3>`) 
      continue
    }
    if (line.startsWith('## ')) {
      if (inList) { out.push('</ul>'); inList = false }
      out.push(`<h2>${inlineFormat(escapeHtml(line.slice(3)))}</h2>`) 
      continue
    }
    if (line.startsWith('# ')) {
      if (inList) { out.push('</ul>'); inList = false }
      out.push(`<h1>${inlineFormat(escapeHtml(line.slice(2)))}</h1>`) 
      continue
    }
    if (/^[*-]\s+/.test(line)) {
      if (!inList) { out.push('<ul class="list-disc pl-5">'); inList = true }
      out.push(`<li>${inlineFormat(escapeHtml(line.replace(/^[*-]\s+/, '')))}</li>`) 
      continue
    }
    if (line === '') { if (inList) { out.push('</ul>'); inList = false } continue }
    if (inList) { out.push('</ul>'); inList = false }
    out.push(`<p>${inlineFormat(escapeHtml(line))}</p>`)
  }
  if (inList) out.push('</ul>')
  return out.join('')
}

export default function ProductDetailPage() {
  const params = useParams()
  const id = (params?.id as string) || ''
  const router = useRouter()

  const { user, userData } = useAuth()
  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [wishlisted, setWishlisted] = useState(false)
  
  const images = useMemo(() => {
    if (!product) return [] as string[]
    const list = (product.images && product.images.length > 0)
      ? product.images
      : (product.imageUrl ? [product.imageUrl] : [])
    return list
  }, [product])

  useEffect(() => {
    // Check wishlist status
    if (typeof window !== 'undefined' && id) {
      try {
        const arr = JSON.parse(localStorage.getItem('wishlist') || '[]')
        setWishlisted(Array.isArray(arr) && arr.includes(id))
      } catch {}
    }
  }, [id])

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        setLoading(true)
        const snap = await get(ref(database, `products/${id}`))
        if (!mounted) return
        const data = snap.val()
        if (!data) {
          setProduct(null)
        } else {
          // Ensure id is present
          setProduct({ id, ...data })
        }
      } catch (e: any) {
        console.error('Failed to load product', e)
        setError('Failed to load product')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      mounted = false
    }
  }, [id])

  const toggleWishlist = () => {
    if (typeof window === 'undefined' || !id) return
    try {
      const arr = JSON.parse(localStorage.getItem('wishlist') || '[]')
      let next = Array.isArray(arr) ? arr : []
      if (wishlisted) {
        next = next.filter((pid: string) => pid !== id)
      } else {
        if (!next.includes(id)) next.push(id)
      }
      localStorage.setItem('wishlist', JSON.stringify(next))
      setWishlisted(!wishlisted)
    } catch {}
  }

  const handleAddToCart = async () => {
    if (!product) return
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
    try {
      addToCart(
        {
          productId: product?.id || '',
          name: product?.name || 'Unknown Product',
          price: product?.price || 0,
          image: images[activeImage] || product?.imageUrl || '',
          sellerId: product?.sellerId || '',
          sellerName: product?.sellerName || 'Unknown Seller',
        },
        quantity
      )
    } catch (err) {
      console.error('Error adding to cart:', err)
      alert('Failed to add item to cart')
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6"><ChevronLeft className="h-4 w-4 mr-1"/>Back</Button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="h-96 bg-gray-100 animate-pulse rounded-xl" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 bg-gray-100 animate-pulse rounded" />
            <div className="h-24 w-full bg-gray-100 animate-pulse rounded" />
            <div className="h-10 w-40 bg-gray-100 animate-pulse rounded" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 text-center">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6"><ChevronLeft className="h-4 w-4 mr-1"/>Back</Button>
        <h1 className="text-2xl font-semibold mb-2">Product not found</h1>
        <p className="text-gray-600 mb-6">The product you are looking for does not exist.</p>
        <Button onClick={() => router.push('/')}>Go Home</Button>
      </div>
    )
  }

  const productName = product?.name || 'Unknown Product'
  const productDescription = product?.description || 'No description available'
  const productPrice = product?.price || 0
  const productCategory = product?.category || 'Uncategorized'
  const productSellerName = product?.sellerName || 'Unknown Seller'
  const productStock = product?.stock || 0
  const productColors = product?.colors || []
  const productSizes = product?.sizes || []
  const mrp: number = (product as any)?.mrp || 0
  const hasDiscount = mrp > productPrice && productPrice > 0
  const discountPercent = hasDiscount ? Math.round(((mrp - productPrice) / mrp) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50">
      {/* Enhanced Header with Breadcrumb */}
      <div className="bg-white border-b-2 border-orange-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <Button 
              variant="ghost" 
              onClick={() => router.back()} 
              className="group text-gray-700 hover:text-orange-600 hover:bg-orange-50 font-medium transition-all duration-300"
            >
              <ChevronLeft className="h-4 w-4 mr-1 group-hover:-translate-x-1 transition-transform"/>Back
            </Button>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleWishlist}
                className="p-2 rounded-lg hover:bg-orange-50 transition-colors duration-300"
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} />
              </button>
              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: productName, url: window.location.href })
                  }
                }}
                className="p-2 rounded-lg hover:bg-orange-50 transition-colors duration-300"
                aria-label="Share product"
              >
                <Share2 className="h-5 w-5 text-gray-400 hover:text-orange-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Enhanced Image Gallery Section */}
          <div className="space-y-4">
            {/* Main Image with Premium Effects */}
            <div className="group relative overflow-hidden rounded-3xl bg-white border-2 border-gray-200 shadow-2xl hover:shadow-[0_25px_60px_rgba(251,146,60,0.3)] transition-all duration-700">
              {/* Background Glow Effects */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange-300/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              {/* Badges */}
              <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
                <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-3 py-1.5 text-xs font-bold shadow-lg">
                  {productCategory}
                </Badge>
                {hasDiscount && (
                  <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1.5 text-xs font-bold shadow-lg">
                    -{discountPercent}% OFF
                  </Badge>
                )}
                {productStock <= 5 && productStock > 0 && (
                  <Badge className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white px-3 py-1.5 text-xs font-bold shadow-lg animate-pulse">
                    Only {productStock} Left
                  </Badge>
                )}
              </div>

              {/* Main Product Image */}
              <div className="relative bg-gradient-to-br from-gray-50 via-white to-gray-50 p-8">
                {images.length > 0 ? (
                  <img
                    src={images[activeImage] || '/placeholder.svg'}
                    alt={productName}
                    className="w-full h-[400px] object-contain transition-all duration-700 group-hover:scale-105 filter group-hover:brightness-105"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      target.nextElementSibling?.classList.remove('hidden')
                    }}
                  />
                ) : null}
                <div className={`w-full h-[400px] bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center ${images.length > 0 ? 'hidden' : ''}`}>
                  <Package className="h-24 w-24 text-gray-400" />
                </div>
                
                {/* Image Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              </div>
            </div>

            {/* Thumbnail Gallery with Premium Design */}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                {images.slice(0, 6).map((img, idx) => (
                  <button
                    key={idx}
                    aria-label={`Preview ${idx + 1}`}
                    onMouseEnter={() => setActiveImage(idx)}
                    onClick={() => setActiveImage(idx)}
                    className={`group/thumb relative h-20 w-20 rounded-xl overflow-hidden border-2 transition-all duration-300 flex-shrink-0 ${
                      idx === activeImage 
                        ? 'border-orange-500 shadow-lg shadow-orange-500/30 scale-105' 
                        : 'border-gray-200 hover:border-orange-300 hover:scale-105'
                    }`}
                  >
                    <img src={img} alt={`${productName} ${idx + 1}`} className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-110" />
                    {idx === activeImage && (
                      <div className="absolute inset-0 bg-orange-500/10"></div>
                    )}
                  </button>
                ))}
                {images.length > 6 && (
                  <div className="h-20 w-20 rounded-xl border-2 border-gray-200 flex items-center justify-center text-xs text-gray-500 font-semibold flex-shrink-0">
                    +{images.length - 6}
                  </div>
                )}
              </div>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-700">Quality Assured</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Truck className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-700">Fast Shipping</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <Award className="h-5 w-5 text-white" />
                </div>
                <span className="text-xs font-semibold text-gray-700">Certified</span>
              </div>
            </div>
          </div>

          {/* Enhanced Product Details Section */}
          <div className="space-y-6">
            {/* Product Header */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight">
                  {productName}
                </h1>
                <div className="flex items-center gap-1 bg-orange-100 px-3 py-1.5 rounded-lg">
                  <Star className="h-4 w-4 fill-orange-500 text-orange-500" />
                  <span className="text-sm font-bold text-orange-700">4.8</span>
                </div>
              </div>

              {/* Seller Info */}
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <User className="h-4 w-4" />
                  <span>by <span className="font-semibold text-gray-900">{productSellerName}</span></span>
                </div>
                <div className="h-4 w-px bg-gray-300"></div>
                <div className="flex items-center gap-1.5 text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  <span className="font-medium">Verified Seller</span>
                </div>
              </div>
            </div>

            {/* Price Section - Enhanced */}
            <div className="relative p-6 rounded-2xl bg-gradient-to-br from-orange-50 via-orange-50/50 to-white border-2 border-orange-200 shadow-lg overflow-hidden">
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-200 rounded-full blur-3xl opacity-30"></div>
              
              <div className="relative z-10 space-y-3">
                <div className="flex items-baseline gap-3">
                  <div className="text-4xl font-extrabold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">
                    ₹{productPrice.toLocaleString('en-IN')}
                  </div>
                  {hasDiscount && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg text-gray-400 line-through">₹{mrp.toLocaleString('en-IN')}</span>
                      <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white font-bold">
                        {discountPercent}% OFF
                      </Badge>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-2 text-sm font-semibold px-3 py-1.5 rounded-lg ${
                    productStock > 10 ? 'bg-green-100 text-green-700' : 
                    productStock > 0 ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-red-100 text-red-700'
                  }`}>
                    <div className={`w-2 h-2 rounded-full animate-pulse ${
                      productStock > 10 ? 'bg-green-500' : 
                      productStock > 0 ? 'bg-yellow-500' : 
                      'bg-red-500'
                    }`}></div>
                    {productStock > 10 ? 'In Stock' : productStock > 0 ? `Only ${productStock} Left` : 'Out of Stock'}
                  </div>
                  
                  {hasDiscount && (
                    <div className="text-sm text-green-700 font-semibold">
                      You Save ₹{(mrp - productPrice).toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Product Description */}
            <div className="p-6 bg-white rounded-2xl border-2 border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Package className="h-5 w-5 text-orange-600" />
                Product Description
              </h3>
              <div className="text-sm leading-relaxed text-gray-700 [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-semibold [&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-800 [&_ul]:list-disc [&_ul]:pl-5 [&_p]:mb-3 [&_ul]:space-y-1 [&_strong]:font-semibold [&_strong]:text-gray-900">
                <div dangerouslySetInnerHTML={{ __html: mdToHtml(productDescription) }} />
              </div>
            </div>

            {/* Variants Section */}
            {(productColors.length > 0 || productSizes.length > 0) && (
              <div className="p-6 bg-white rounded-2xl border-2 border-gray-200 shadow-sm space-y-4">
                {productColors.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Palette className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-bold text-gray-900">Available Colors</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {productColors.map((c, i) => (
                        <Badge key={i} variant="outline" className="px-3 py-1.5 border-2 hover:border-orange-500 hover:bg-orange-50 transition-colors cursor-pointer">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {productSizes.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Ruler className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-bold text-gray-900">Available Sizes</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {productSizes.map((s, i) => (
                        <Badge key={i} variant="outline" className="px-3 py-1.5 border-2 hover:border-orange-500 hover:bg-orange-50 transition-colors cursor-pointer">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quantity Selector & CTA */}
            <div className="space-y-4">
              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-700">Quantity:</span>
                <div className="flex items-center gap-3 bg-white border-2 border-gray-200 rounded-xl px-4 py-2 shadow-sm">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="text-gray-600 hover:text-orange-600 disabled:text-gray-300 font-bold text-lg transition-colors"
                  >
                    −
                  </button>
                  <span className="text-lg font-bold text-gray-900 min-w-[2rem] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(productStock, quantity + 1))}
                    disabled={quantity >= productStock}
                    className="text-gray-600 hover:text-orange-600 disabled:text-gray-300 font-bold text-lg transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleAddToCart}
                  disabled={productStock <= 0}
                  className="flex-1 h-14 text-base font-bold bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  {productStock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => router.push('/')}
                  className="sm:w-auto h-14 px-6 border-2 border-orange-500 text-orange-600 hover:bg-orange-50 font-semibold transition-all duration-300"
                >
                  Continue Shopping
                </Button>
              </div>

              {/* Quick Info */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 text-gray-600">
                  <Truck className="h-4 w-4 text-green-600" />
                  <span>Free delivery on orders over ₹500</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <span>100% Genuine Products</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Shield className="h-4 w-4 text-purple-600" />
                  <span>Secure Payment Options</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <span>Best Price Guaranteed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
