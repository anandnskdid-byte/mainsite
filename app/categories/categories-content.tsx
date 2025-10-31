'use client'

import { useState, useEffect } from 'react'
import { database } from '@/lib/firebase'
import { ref, onValue } from 'firebase/database'
import type { Product, Category } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ProductCard } from '@/components/products/product-card'
import { Search, Filter, Package, ShoppingBag, ArrowLeft, Grid, List } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export function CategoriesContent() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('newest')
  const [priceRange, setPriceRange] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [availability, setAvailability] = useState<string>('all')
  const [minPrice, setMinPrice] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<string>('')

  const searchParams = useSearchParams()

  useEffect(() => {
    const categoryFromUrl = searchParams.get('category')
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl)
    }
  }, [searchParams])

  useEffect(() => {
    console.log('Setting up Firebase listeners for categories page...')
    try {
      // Load products
      const productsRef = ref(database, 'products')
      const unsubscribeProducts = onValue(productsRef, (snapshot) => {
        try {
          const data = snapshot.val()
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
              .filter(product => product.name && product.category)
              .sort((a, b) => b.createdAt - a.createdAt)
            
            setProducts(productList)
          }
        } catch (err) {
          console.error('Error processing products:', err)
        }
      })

      // Load categories
      const categoriesRef = ref(database, 'categories')
      const unsubscribeCategories = onValue(categoriesRef, (snapshot) => {
        try {
          const data = snapshot.val()
          if (data) {
            const categoryList = Object.entries(data).map(([id, category]: [string, any]) => ({
              id,
              ...category,
              name: category?.name || '',
              description: category?.description || '',
              imageUrl: category?.imageUrl || ''
            }))
            setCategories(categoryList)
          }
        } catch (err) {
          console.error('Error processing categories:', err)
        } finally {
          setLoading(false)
        }
      })

      return () => {
        unsubscribeProducts()
        unsubscribeCategories()
      }
    } catch (err) {
      console.error('Error setting up Firebase listeners:', err)
      setError('Failed to load data')
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let result = [...products]

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter(product => product.category === selectedCategory)
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(product => 
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term)
      )
    }

    // Filter by price range
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number)
      result = result.filter(product => {
        const price = product.price
        return price >= min && (isNaN(max) || price <= max)
      })
    }

    // Filter by custom price range
    if (minPrice || maxPrice) {
      const min = minPrice ? parseFloat(minPrice) : 0
      const max = maxPrice ? parseFloat(maxPrice) : Infinity
      result = result.filter(product => {
        const price = product.price
        return price >= min && price <= max
      })
    }

    // Filter by availability
    if (availability === 'in-stock') {
      result = result.filter(product => product.stock > 0)
    } else if (availability === 'low-stock') {
      result = result.filter(product => product.stock > 0 && product.stock <= 5)
    } else if (availability === 'out-of-stock') {
      result = result.filter(product => product.stock === 0)
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        result.sort((a, b) => b.price - a.price)
        break
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name))
        break
      case 'popularity':
        result.sort((a, b) => (b.stock - a.stock))
        break
      case 'newest':
      default:
        result.sort((a, b) => b.createdAt - a.createdAt)
        break
    }

    setFilteredProducts(result)
  }, [products, selectedCategory, searchTerm, sortBy, priceRange, availability, minPrice, maxPrice])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // The search is handled by the useEffect above
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading categories...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="mb-4 md:mb-0">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
            {selectedCategory === 'all' 
              ? 'All Products' 
              : categories.find(cat => cat.id === selectedCategory)?.name || 'Products'}
          </h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-gray-600 font-medium">
              {filteredProducts.length} products found
            </p>
            {filteredProducts.length > 0 && (
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center gap-1 text-green-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="font-medium">{filteredProducts.filter(p => p.stock > 0).length} Available</span>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="flex-1 md:max-w-xs">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </form>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Filters */}
        <div className="space-y-6">
          <Card className="border-2 border-orange-100 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-white">
              <CardTitle className="flex items-center gap-2 text-orange-700">
                <Filter className="h-5 w-5" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 flex items-center gap-2">
                  <Package className="h-4 w-4 text-orange-600" />
                  Categories
                </h3>
                <div className="space-y-2">
                  <Button
                    variant={selectedCategory === 'all' ? 'default' : 'ghost'}
                    className={`w-full justify-start transition-all ${
                      selectedCategory === 'all' 
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg' 
                        : 'hover:bg-orange-50'
                    }`}
                    onClick={() => setSelectedCategory('all')}
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    All Categories
                    <Badge className="ml-auto bg-white text-orange-600">{products.length}</Badge>
                  </Button>
                  {categories.map((category) => {
                    const count = products.filter(p => p.category === category.id).length
                    return (
                      <Button
                        key={category.id}
                        variant={selectedCategory === category.id ? 'default' : 'ghost'}
                        className={`w-full justify-start transition-all ${
                          selectedCategory === category.id 
                            ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg' 
                            : 'hover:bg-orange-50'
                        }`}
                        onClick={() => setSelectedCategory(category.id)}
                      >
                        {category.name}
                        <Badge className={`ml-auto ${
                          selectedCategory === category.id 
                            ? 'bg-white text-orange-600' 
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {count}
                        </Badge>
                      </Button>
                    )
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Price Range</h3>
                <div className="space-y-2">
                  {[
                    { label: 'All', value: 'all' },
                    { label: 'Under ₹500', value: '0-500' },
                    { label: '₹500 - ₹1000', value: '500-1000' },
                    { label: '₹1000 - ₹2000', value: '1000-2000' },
                    { label: 'Over ₹2000', value: '2000-100000' },
                  ].map((range) => (
                    <Button
                      key={range.value}
                      variant={priceRange === range.value ? 'default' : 'ghost'}
                      className="w-full justify-start"
                      onClick={() => {
                        setPriceRange(range.value)
                        setMinPrice('')
                        setMaxPrice('')
                      }}
                    >
                      {range.label}
                    </Button>
                  ))}
                </div>
                
                {/* Custom Price Range */}
                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">Custom Range</h4>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={minPrice}
                      onChange={(e) => {
                        setMinPrice(e.target.value)
                        setPriceRange('all')
                      }}
                      className="text-sm"
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={maxPrice}
                      onChange={(e) => {
                        setMaxPrice(e.target.value)
                        setPriceRange('all')
                      }}
                      className="text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Availability</h3>
                <div className="space-y-2">
                  {[
                    { label: 'All Products', value: 'all' },
                    { label: 'In Stock', value: 'in-stock' },
                    { label: 'Low Stock (≤5)', value: 'low-stock' },
                    { label: 'Out of Stock', value: 'out-of-stock' },
                  ].map((item) => (
                    <Button
                      key={item.value}
                      variant={availability === item.value ? 'default' : 'ghost'}
                      className="w-full justify-start"
                      onClick={() => setAvailability(item.value)}
                    >
                      {item.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Sort By</h3>
                <div className="space-y-2">
                  {[
                    { label: 'Newest First', value: 'newest' },
                    { label: 'Price: Low to High', value: 'price-low' },
                    { label: 'Price: High to Low', value: 'price-high' },
                    { label: 'Name: A to Z', value: 'name-asc' },
                    { label: 'Name: Z to A', value: 'name-desc' },
                    { label: 'Most Popular', value: 'popularity' },
                  ].map((sort) => (
                    <Button
                      key={sort.value}
                      variant={sortBy === sort.value ? 'default' : 'ghost'}
                      className="w-full justify-start"
                      onClick={() => setSortBy(sort.value)}
                    >
                      {sort.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products */}
        <div className="md:col-span-3">
          {/* Active Filters Display */}
          {(selectedCategory !== 'all' || searchTerm || priceRange !== 'all' || availability !== 'all' || minPrice || maxPrice) && (
            <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 via-white to-orange-50 rounded-lg border-2 border-orange-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Filter className="h-4 w-4 text-orange-600" />
                  Active Filters
                </h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => {
                    setSelectedCategory('all')
                    setSearchTerm('')
                    setPriceRange('all')
                    setAvailability('all')
                    setMinPrice('')
                    setMaxPrice('')
                  }}
                  className="text-orange-600 hover:text-orange-700 hover:bg-orange-100"
                >
                  Clear All
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedCategory !== 'all' && (
                  <Badge className="bg-orange-100 text-orange-700 px-3 py-1">
                    Category: {categories.find(c => c.id === selectedCategory)?.name}
                  </Badge>
                )}
                {searchTerm && (
                  <Badge className="bg-blue-100 text-blue-700 px-3 py-1">
                    Search: "{searchTerm}"
                  </Badge>
                )}
                {priceRange !== 'all' && (
                  <Badge className="bg-green-100 text-green-700 px-3 py-1">
                    Price: {priceRange.split('-').map(p => `₹${p}`).join(' - ')}
                  </Badge>
                )}
                {(minPrice || maxPrice) && (
                  <Badge className="bg-green-100 text-green-700 px-3 py-1">
                    Custom Price: ₹{minPrice || '0'} - ₹{maxPrice || '∞'}
                  </Badge>
                )}
                {availability !== 'all' && (
                  <Badge className="bg-purple-100 text-purple-700 px-3 py-1">
                    {availability === 'in-stock' ? 'In Stock' : availability === 'low-stock' ? 'Low Stock' : 'Out of Stock'}
                  </Badge>
                )}
              </div>
            </div>
          )}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Package className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium">No products found</h3>
              <p className="text-gray-500 mt-2">
                Try adjusting your search or filter to find what you're looking for.
              </p>
              <Button className="mt-4" onClick={() => {
                setSelectedCategory('all')
                setSearchTerm('')
                setPriceRange('all')
                setAvailability('all')
                setMinPrice('')
                setMaxPrice('')
                setSortBy('newest')
              }}>
                Clear all filters
              </Button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredProducts.map((product) => (
                <div key={product.id} className="border rounded-lg p-4">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-48 h-48 bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={product.imageUrl || '/placeholder.svg'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium">{product.name}</h3>
                      <p className="text-gray-600 mt-1">{product.sellerName}</p>
                      <p className="text-lg font-bold mt-2">
                        ₹{product.price.toLocaleString('en-IN')}
                      </p>
                      <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                        {product.description}
                      </p>
                      <div className="mt-4 flex items-center gap-2">
                        <Button size="sm">Add to Cart</Button>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
