'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ShoppingCart, User, LogOut, Home, Package, Users, MessageSquare, Menu, Search, ChevronLeft, ChevronRight, Info, ArrowRight } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { logoutUser } from '@/lib/auth'
import { useCart } from '@/contexts/cart-context'
import { useState, useEffect, useRef } from 'react'
import type { Category, Product } from '@/types'
import { database } from '@/lib/firebase'
import { ref, onValue, get } from 'firebase/database'

export function Navbar() {
  const { user, userData, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const { state } = useCart()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const catScrollRef = useRef<HTMLDivElement>(null)
  const [activeCat, setActiveCat] = useState<Category | null>(null)
  const [loadingCat, setLoadingCat] = useState<string | null>(null)
  const [catProducts, setCatProducts] = useState<Record<string, Product[]>>({})
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const scrollCats = (dx: number) => {
    const el = catScrollRef.current
    if (el) el.scrollBy({ left: dx, behavior: 'smooth' })
  }

  const fetchProductsForCategory = async (catName: string) => {
    if (catProducts[catName]) return
    try {
      setLoadingCat(catName)
      const snapshot = await get(ref(database, 'products'))
      const data = snapshot.val()
      let list: Product[] = []
      if (data) {
        list = (Object.entries(data)
          .map(([id, p]: [string, any]) => ({ id, ...(p as any) }))
          .filter((p: any) => p?.name && p?.category === catName)
          .sort((a: any, b: any) => (b?.createdAt || 0) - (a?.createdAt || 0))
          .slice(0, 8)) as Product[]
      }
      setCatProducts(prev => ({ ...prev, [catName]: list }))
    } catch (e) {
      console.error('Navbar products load failed:', e)
      setCatProducts(prev => ({ ...prev, [catName]: [] }))
    } finally {
      setLoadingCat(prev => (prev === catName ? null : prev))
    }
  }

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
  }

  const scheduleClose = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    closeTimerRef.current = setTimeout(() => setActiveCat(null), 400)
  }

  const openCat = (cat: Category) => {
    cancelClose()
    setActiveCat(cat)
    fetchProductsForCategory(cat.name)
  }

  useEffect(() => {
    try {
      const categoriesRef = ref(database, 'categories')
      const unsubscribe = onValue(categoriesRef, (snapshot) => {
        const data = snapshot.val()
        if (data) {
          const list = Object.entries(data).map(([id, c]: [string, any]) => ({
            id,
            name: c?.name || '',
            description: c?.description || '',
            imageUrl: c?.imageUrl || ''
          })).filter(c => c.name)
          setCategories(list)
        } else {
          setCategories([])
        }
      })
      return () => unsubscribe()
    } catch (e) {
      console.error('Navbar categories load failed:', e)
    }
  }, [])

  const handleLogout = async () => {
    try {
      await logoutUser()
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`)
    }
  }

  // Hide navbar completely on invoice pages
  if (pathname?.startsWith('/invoices')) {
    return null
  }

  return (
    <nav className="bg-white/80 backdrop-blur-2xl shadow-2xl border-b-2 border-orange-200/50 sticky top-0 z-50 transition-all duration-500">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-orange-50/30 via-transparent to-purple-50/30 pointer-events-none"></div>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-orange-400 to-orange-500"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex items-center justify-between h-16">
          {/* Enhanced Logo with Premium Effects */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-3 group relative">
              {/* Glow Effect */}
              <div className="absolute -inset-2 bg-gradient-to-r from-orange-500/20 to-orange-600/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <div className="relative p-2 bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 border-2 border-white/20">
                {/* Inner Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                <Home className="h-5 w-5 text-white drop-shadow-lg relative z-10" />
                
                {/* Sparkle Effect */}
                <div className="absolute top-0 right-0 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 group-hover:animate-ping"></div>
              </div>
              
              <div className="hidden sm:block">
                <span className="text-lg font-extrabold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent drop-shadow-sm">
                  Shri Karni
                </span>
                <div className="text-[10px] font-semibold text-gray-500 -mt-0.5 group-hover:text-orange-600 transition-colors duration-300">Home Solutions</div>
              </div>
              <span className="text-lg font-extrabold bg-gradient-to-r from-orange-600 via-orange-500 to-orange-600 bg-clip-text text-transparent sm:hidden">
                Shri Karni
              </span>
            </Link>
          </div>

          {/* Enhanced Search (desktop) with Glassmorphism */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative group">
                {/* Floating Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-orange-500/30 via-orange-400/30 to-orange-500/30 rounded-3xl blur-lg opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
                
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-all duration-300 z-10 group-focus-within:scale-110" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Products..."
                  className="relative h-11 pl-11 pr-24 bg-gradient-to-r from-gray-50/90 via-white/90 to-gray-50/90 backdrop-blur-xl border-2 border-gray-200 hover:border-orange-300 rounded-2xl text-sm placeholder:text-gray-400 focus:border-orange-400 focus:bg-white/95 focus:shadow-xl focus:shadow-orange-500/20 transition-all duration-500 hover:bg-white/95 font-medium"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 hover:from-orange-600 hover:via-orange-700 hover:to-orange-600 text-white rounded-xl px-4 py-2 transition-all duration-300 hover:scale-105 hover:shadow-lg shadow-orange-500/30 font-bold text-sm"
                >
                  Search
                </Button>
              </div>
            </form>
          </div>

          {/* Enhanced Right actions (desktop) with Premium Effects */}
          <div className="hidden md:flex items-center gap-3">
            {loading ? (
              <div className="animate-pulse flex space-x-3">
                <div className="h-12 w-28 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl"></div>
                <div className="h-12 w-24 bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl"></div>
              </div>
            ) : user && userData ? (
              <>
                {/* Quick Links with Premium Design */}
                <Link href="/categories">
                  <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-xl px-3 py-2 font-semibold overflow-hidden text-sm h-9">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <Package className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                    <span className="relative z-10">Categories</span>
                  </Button>
                </Link>

                {/* About with Premium Design */}
                <Link href="/shrkarni-premium/about">
                  <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-xl px-3 py-2 font-semibold overflow-hidden text-sm h-9">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <Info className="h-3.5 w-3.5 mr-1.5 group-hover:scale-110 transition-all duration-300" />
                    <span className="relative z-10">About</span>
                  </Button>
                </Link>

                {/* Enhanced Cart with Premium Badge */}
                <Link href="/cart">
                  <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-xl px-3 py-2 font-semibold overflow-hidden text-sm h-9">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <ShoppingCart className="h-4 w-4 mr-1.5 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                    <span className="relative z-10">Cart</span>
                    {state.itemCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px] bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white shadow-lg shadow-orange-500/40 animate-pulse border-2 border-white font-bold">
                        {state.itemCount > 99 ? '99+' : state.itemCount}
                      </Badge>
                    )}
                  </Button>
                </Link>

                {/* Enhanced User Menu with Glassmorphism */}
                <div className="flex items-center gap-2 pl-4 ml-2 border-l-2 border-gradient-to-b from-gray-200 to-transparent">
                  <Link href={userData.role === 'customer' ? '/customer/profile' : userData.role === 'seller' ? '/seller/dashboard' : '/admin/dashboard'}>
                    <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl px-4 py-2.5 font-semibold overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all duration-300">
                          <User className="h-4 w-4 text-white" />
                        </div>
                        <span className="relative z-10 max-w-[100px] truncate">{userData.name}</span>
                      </div>
                    </Button>
                  </Link>
                  
                  {userData.role !== 'customer' && (
                    <Link href={userData.role === 'seller' ? '/seller/dashboard' : '/admin/dashboard'}>
                      <Button size="sm" className="relative group bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 hover:from-orange-600 hover:via-orange-700 hover:to-orange-600 text-white shadow-xl shadow-orange-500/30 hover:shadow-2xl hover:shadow-orange-600/40 transition-all duration-300 hover:scale-105 rounded-2xl px-5 py-2.5 font-bold overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <span className="relative z-10">Dashboard</span>
                      </Button>
                    </Link>
                  )}
                  
                  <Button variant="ghost" size="sm" onClick={handleLogout} className="relative group text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-300 rounded-2xl p-2.5 overflow-hidden">
                    <div className="absolute inset-0 bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <LogOut className="h-4 w-4 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Quick Links for Guests */}
                <Link href="/categories">
                  <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl px-4 py-2.5 font-semibold overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <Package className="h-4 w-4 mr-2 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                    <span className="relative z-10">Categories</span>
                  </Button>
                </Link>

                {/* About (Guests) */}
                <Link href="/shrkarni-premium/about">
                  <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl px-4 py-2.5 font-semibold overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <Info className="h-4 w-4 mr-2 group-hover:scale-110 transition-all duration-300" />
                    <span className="relative z-10">About</span>
                  </Button>
                </Link>

                {/* Enhanced Cart for Guests */}
                <Link href="/cart">
                  <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl px-4 py-2.5 font-semibold overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <ShoppingCart className="h-5 w-5 mr-2 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                    <span className="relative z-10">Cart</span>
                    {state.itemCount > 0 && (
                      <Badge className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white shadow-xl shadow-orange-500/40 animate-pulse border-2 border-white font-bold">
                        {state.itemCount > 99 ? '99+' : state.itemCount}
                      </Badge>
                    )}
                  </Button>
                </Link>

                {/* Enhanced Auth Buttons with Premium Design */}
                <div className="flex items-center gap-2 pl-4 ml-2 border-l-2 border-gradient-to-b from-gray-200 to-transparent">
                  <Link href="/auth/login">
                    <Button variant="ghost" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl px-4 py-2.5 font-semibold overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <User className="h-4 w-4 mr-2 group-hover:scale-110 transition-all duration-300" />
                      <span className="relative z-10">Login</span>
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button className="relative group bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 hover:from-orange-600 hover:via-orange-700 hover:to-orange-600 text-white shadow-xl shadow-orange-500/30 hover:shadow-2xl hover:shadow-orange-600/40 transition-all duration-300 hover:scale-105 rounded-2xl px-6 py-2.5 font-bold overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <span className="relative z-10">Register</span>
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>

          {/* Enhanced Mobile actions with Premium Design */}
          <div className="md:hidden ml-auto flex items-center space-x-2">
            {/* Mobile Search */}
            <Link href="/search">
              <Button variant="ghost" size="sm" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl p-2.5 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <Search className="h-5 w-5 group-hover:scale-110 transition-all duration-300" />
              </Button>
            </Link>

            {/* Mobile Cart */}
            <Link href="/cart">
              <Button variant="ghost" size="sm" className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl p-2.5 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <ShoppingCart className="h-5 w-5 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
                {state.itemCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-gradient-to-r from-orange-500 via-orange-600 to-orange-700 text-white shadow-lg shadow-orange-500/40 border-2 border-white font-bold">
                    {state.itemCount > 9 ? '9+' : state.itemCount}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="relative group text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 rounded-2xl p-2.5 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <Menu className="h-5 w-5 group-hover:scale-110 transition-all duration-300" />
            </Button>
          </div>
        </div>

        {/* Enhanced Categories strip (desktop) with Glassmorphism */}
        {categories.length > 0 && (
          <div className="hidden md:block relative bg-gradient-to-r from-orange-50/50 via-white/50 to-orange-50/50 backdrop-blur-sm border-t border-orange-100/50">
            <div className="relative" onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
              {/* Scroll buttons with Premium Design */}
              <button
                type="button"
                aria-label="Scroll left"
                onClick={() => scrollCats(-300)}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-2xl bg-white/90 backdrop-blur-xl shadow-xl ring-2 ring-orange-200 flex items-center justify-center hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 hover:ring-orange-300 hover:scale-110 transition-all duration-300 group"
              >
                <ChevronLeft className="h-4 w-4 text-gray-600 group-hover:text-orange-600 group-hover:scale-110 transition-all duration-300" />
              </button>

              <div ref={catScrollRef} className="overflow-x-auto px-12 scrollbar-hide">
                <div className="flex gap-2 py-2.5">
                  {categories.map((cat, index) => (
                    <div key={cat.id} className="inline-block" style={{ animationDelay: `${index * 30}ms` }}>
                      <Link href={`/?category=${encodeURIComponent(cat.name)}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="relative group rounded-full whitespace-nowrap border-2 border-gray-200 hover:border-orange-400 bg-white/80 backdrop-blur-sm hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300 hover:shadow-lg hover:shadow-orange-500/20 hover:scale-105 font-medium px-3 py-1.5 text-sm h-auto overflow-hidden"
                          onMouseEnter={() => openCat(cat)}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 via-transparent to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <span className="relative z-10 text-gray-700 group-hover:text-orange-700 transition-colors duration-300">{cat.name}</span>
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                aria-label="Scroll right"
                onClick={() => scrollCats(300)}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-2xl bg-white/90 backdrop-blur-xl shadow-xl ring-2 ring-orange-200 flex items-center justify-center hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 hover:ring-orange-300 hover:scale-110 transition-all duration-300 group"
              >
                <ChevronRight className="h-4 w-4 text-gray-600 group-hover:text-orange-600 group-hover:scale-110 transition-all duration-300" />
              </button>

              {/* Enhanced Category dropdown with Glassmorphism */}
              {activeCat && (
                <div className="absolute left-0 right-0 top-full z-40 pt-2" onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
                  <div className="bg-white/95 backdrop-blur-2xl border-2 border-orange-200/50 rounded-3xl shadow-2xl shadow-orange-500/10 p-6 relative overflow-hidden">
                    {/* Background Glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-200/30 to-transparent rounded-full blur-3xl"></div>
                    
                    <div className="relative z-10 flex items-center gap-5 mb-5">
                      {activeCat.imageUrl && (
                        <div className="relative group/img">
                          <div className="absolute inset-0 bg-gradient-to-br from-orange-400/30 to-purple-400/30 rounded-2xl blur-md opacity-0 group-hover/img:opacity-70 transition-opacity duration-500"></div>
                          <img
                            src={activeCat.imageUrl}
                            alt={activeCat.name}
                            className="relative h-20 w-20 object-cover rounded-2xl shadow-lg group-hover/img:scale-110 group-hover/img:rotate-6 transition-all duration-500 border-2 border-orange-200"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-extrabold text-xl text-gray-900 truncate bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">{activeCat.name}</div>
                        {activeCat.description && (
                          <div className="text-sm text-gray-600 line-clamp-2 mt-1 font-medium">{activeCat.description}</div>
                        )}
                        <Link
                          href={`/?category=${encodeURIComponent(activeCat.name)}`}
                          className="inline-flex items-center gap-1 mt-2 text-sm font-bold text-orange-600 hover:text-orange-700 hover:underline group/link"
                        >
                          Explore {activeCat.name}
                          <ArrowRight className="h-3 w-3 group-hover/link:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </div>
                    <div className="relative mt-5 pt-5 border-t-2 border-orange-100">
                      {loadingCat === activeCat.name ? (
                        <div className="grid grid-cols-4 gap-4">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-3">
                              <div className="h-16 w-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl animate-pulse" />
                              <div className="flex-1 space-y-2">
                                <div className="h-3 w-28 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full animate-pulse" />
                                <div className="h-3 w-16 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full animate-pulse" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : catProducts[activeCat.name]?.length ? (
                        <div className="grid grid-cols-4 gap-4">
                          {catProducts[activeCat.name]!.map((p) => (
                            <Link key={p.id} href={`/products/${p.id}`} className="group/product flex items-center gap-3 p-2 rounded-2xl hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 transition-all duration-300">
                              <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 to-transparent rounded-xl blur-md opacity-0 group-hover/product:opacity-100 transition-opacity duration-300"></div>
                                <img
                                  src={(p as any).imageUrl || (p as any).images?.[0] || '/placeholder.png'}
                                  alt={p.name}
                                  className="relative h-16 w-16 object-cover rounded-xl border-2 border-gray-200 group-hover/product:border-orange-300 shadow-md group-hover/product:shadow-xl group-hover/product:scale-110 transition-all duration-300"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-bold text-gray-900 truncate group-hover/product:text-orange-700 transition-colors duration-300">{p.name}</div>
                                {typeof (p as any).price === 'number' && (
                                  <div className="text-xs font-semibold text-orange-600">₹{((p as any).price as number).toLocaleString('en-IN')}</div>
                                )}
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500 text-center py-4">No products found.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Enhanced Search (mobile) with Glassmorphism */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearchSubmit} className="w-full">
            <div className="relative group">
              {/* Floating Glow Effect */}
              <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500/30 via-orange-400/30 to-orange-500/30 rounded-3xl blur-md opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"></div>
              
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 group-focus-within:text-orange-500 transition-all duration-300 z-10 group-focus-within:scale-110" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Products..."
                className="relative h-12 pl-10 pr-4 bg-gradient-to-r from-gray-50/90 via-white/90 to-gray-50/90 backdrop-blur-xl border-2 border-gray-200 hover:border-orange-300 rounded-3xl focus:border-orange-400 focus:bg-white/95 focus:shadow-xl focus:shadow-orange-500/10 transition-all duration-500 font-medium"
              />
            </div>
          </form>
        </div>

          {/* Enhanced Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-100 bg-gradient-to-b from-white to-gray-50/50">
              <div className="px-3 pt-3 pb-4 space-y-2">
                {user && userData ? (
                  <>
                    {/* User Info Card */}
                    <div className="mb-3 p-3 rounded-xl bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-md">
                          <User className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{userData.name}</p>
                          <p className="text-xs text-orange-600 font-semibold capitalize">{userData.role}</p>
                        </div>
                      </div>
                    </div>

                    {/* Dashboard Links */}
                    {userData.role === 'admin' && (
                      <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                          <div className="flex items-center gap-3 w-full">
                            <div className="h-8 w-8 rounded-lg bg-purple-100 flex items-center justify-center">
                              <Users className="h-4 w-4 text-purple-600" />
                            </div>
                            <span className="font-medium">Admin Dashboard</span>
                          </div>
                        </Button>
                      </Link>
                    )}

                    {userData.role === 'seller' && (
                      <Link href="/seller/dashboard" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                          <div className="flex items-center gap-3 w-full">
                            <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
                              <Package className="h-4 w-4 text-blue-600" />
                            </div>
                            <span className="font-medium">Seller Dashboard</span>
                          </div>
                        </Button>
                      </Link>
                    )}

                    {userData.role === 'customer' && (
                      <Link href="/customer/profile" onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                          <div className="flex items-center gap-3 w-full">
                            <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center">
                              <User className="h-4 w-4 text-green-600" />
                            </div>
                            <span className="font-medium">My Profile</span>
                          </div>
                        </Button>
                      </Link>
                    )}

                    {/* About Link (Logged in) */}
                    <Link href="/shrkarni-premium/about" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                        <div className="flex items-center gap-3 w-full">
                          <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                            <Info className="h-4 w-4 text-indigo-600" />
                          </div>
                          <span className="font-medium">About</span>
                        </div>
                      </Button>
                    </Link>

                    {/* Support Link */}
                    <Link href="/crm/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                        <div className="flex items-center gap-3 w-full">
                          <div className="h-8 w-8 rounded-lg bg-yellow-100 flex items-center justify-center">
                            <MessageSquare className="h-4 w-4 text-yellow-600" />
                          </div>
                          <span className="font-medium">Support</span>
                        </div>
                      </Button>
                    </Link>

                    {/* Logout Button */}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => { handleLogout(); setMobileMenuOpen(false); }} 
                      className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 rounded-xl h-11 mt-2"
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="h-8 w-8 rounded-lg bg-red-100 flex items-center justify-center">
                          <LogOut className="h-4 w-4 text-red-600" />
                        </div>
                        <span className="font-medium">Logout</span>
                      </div>
                    </Button>
                  </>
                ) : (
                  <>
                    {/* Guest Menu */}
                    <Link href="/shrkarni-premium/about" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                        <div className="flex items-center gap-3 w-full">
                          <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                            <Info className="h-4 w-4 text-indigo-600" />
                          </div>
                          <span className="font-medium">About</span>
                        </div>
                      </Button>
                    </Link>

                    <Link href="/customer/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                        <div className="flex items-center gap-3 w-full">
                          <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center">
                            <User className="h-4 w-4 text-green-600" />
                          </div>
                          <span className="font-medium">Customer Login</span>
                        </div>
                      </Button>
                    </Link>
                    
                    <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="w-full justify-start text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl h-11">
                        <div className="flex items-center gap-3 w-full">
                          <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
                            <Package className="h-4 w-4 text-blue-600" />
                          </div>
                          <span className="font-medium">Seller/Admin Login</span>
                        </div>
                      </Button>
                    </Link>
                    
                    <Link href="/auth/register" onClick={() => setMobileMenuOpen(false)}>
                      <Button size="sm" className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white shadow-md hover:shadow-lg transition-all duration-200 rounded-xl h-11 mt-2">
                        <div className="flex items-center justify-center gap-2">
                          <User className="h-4 w-4" />
                          <span className="font-semibold">Register</span>
                        </div>
                      </Button>
                    </Link>
                  </>
                )}

                {/* Enhanced Categories Section */}
                {categories.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-md bg-orange-100 flex items-center justify-center">
                          <Package className="h-3.5 w-3.5 text-orange-600" />
                        </div>
                        <span className="text-xs font-bold text-gray-700 uppercase tracking-wide">Categories</span>
                      </div>
                      <Badge className="bg-orange-100 text-orange-700 text-xs">Popular</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {categories.slice(0, 8).map((cat, index) => (
                        <Link key={cat.id} href={`/?category=${encodeURIComponent(cat.name)}`} onClick={() => setMobileMenuOpen(false)}>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full justify-start text-left h-auto py-2.5 px-3 border-2 border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 rounded-xl group"
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <div className="flex items-center gap-2 w-full min-w-0">
                              {cat.imageUrl ? (
                                <img 
                                  src={cat.imageUrl} 
                                  alt={cat.name} 
                                  className="h-6 w-6 rounded-md object-cover flex-shrink-0" 
                                />
                              ) : (
                                <div className="h-6 w-6 rounded-md bg-gray-100 flex items-center justify-center flex-shrink-0">
                                  <Package className="h-3 w-3 text-gray-400" />
                                </div>
                              )}
                              <span className="text-xs font-medium text-gray-700 truncate group-hover:text-orange-700">{cat.name}</span>
                            </div>
                          </Button>
                        </Link>
                      ))}
                    </div>
                    {categories.length > 8 && (
                      <Link href="/categories" onClick={() => setMobileMenuOpen(false)}>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="w-full mt-2 text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-xl"
                        >
                          View All Categories →
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
      </div>
    </nav>
  )
}
