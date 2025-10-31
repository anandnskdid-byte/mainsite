'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { loginUser } from '@/lib/auth'
import { ShoppingCart, User, Lock, Mail, Home, ArrowLeft, Eye, EyeOff, Sparkles, Shield, Truck, Award, CheckCircle, Star, Package, Zap, TrendingUp } from 'lucide-react'

export default function CustomerLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { userData } = await loginUser(email, password)
      
      if (!userData) {
        throw new Error('User data not found')
      }

      if (userData.role !== 'customer') {
        throw new Error('This login is for customers only')
      }
      
      router.push('/')
    } catch (error: any) {
      setError(error.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Advanced Animation Keyframes */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(10deg); }
          66% { transform: translate(-20px, -50px) rotate(-10deg); }
        }
        @keyframes floatParticle {
          0% { transform: translateY(0) rotate(0deg); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 0.5; }
          100% { transform: translateY(-120vh) rotate(720deg); opacity: 0; }
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        @keyframes slideUp {
          0% { transform: translateY(50px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes scaleIn {
          0% { transform: scale(0.8) rotate(-5deg); opacity: 0; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(251, 146, 60, 0.3); }
          50% { box-shadow: 0 0 40px rgba(251, 146, 60, 0.6), 0 0 60px rgba(251, 146, 60, 0.4); }
        }
      `}</style>
      
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-purple-50 relative overflow-hidden">
      {/* Enhanced Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Orbs with Advanced Animations */}
        <div 
          className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-orange-300 to-orange-400 rounded-full blur-3xl opacity-20"
          style={{ animation: 'float 20s ease-in-out infinite' }}
        />
        <div 
          className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-br from-purple-300 to-purple-400 rounded-full blur-3xl opacity-20"
          style={{ animation: 'float 25s ease-in-out infinite reverse', animationDelay: '1s' }}
        />
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-pink-300 to-orange-400 rounded-full blur-3xl opacity-15"
          style={{ animation: 'float 30s ease-in-out infinite', animationDelay: '2s' }}
        />
        
        {/* Floating Particles */}
        {mounted && Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full blur-sm ${i % 3 === 0 ? 'bg-orange-400' : i % 3 === 1 ? 'bg-purple-400' : 'bg-pink-400'}`}
            style={{
              width: `${3 + (i % 4)}px`,
              height: `${3 + (i % 4)}px`,
              left: `${10 + (i * 10)}%`,
              top: '-20px',
              animation: `floatParticle ${15 + (i * 2)}s ease-in-out infinite`,
              animationDelay: `${i * 1.5}s`,
              opacity: 0.4,
            }}
          />
        ))}
      </div>
      {/* Enhanced Header with Slide-in Animation */}
      <div 
        className="relative z-10 bg-white/80 backdrop-blur-md shadow-sm border-b-2 border-orange-100"
        style={{ animation: mounted ? 'slideUp 0.8s ease-out' : 'none' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="group flex items-center space-x-3 transition-all duration-300 hover:scale-105">
              <div className="relative w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl overflow-hidden"
                style={{ animation: mounted ? 'glow 2s ease-in-out infinite' : 'none' }}
              >
                {/* Shimmer effect */}
                <div 
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12"
                  style={{ animation: 'shimmer 2s infinite', backgroundSize: '200% 100%' }}
                />
                <Home className="h-5 w-5 text-white relative z-10 group-hover:rotate-12 transition-transform duration-300" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent relative">
                Shri Karni Home Solutions
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
              </span>
            </Link>
            <Link href="/">
              <Button variant="ghost" size="sm" className="group font-medium hover:bg-orange-50 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-100 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform relative z-10" />
                <span className="relative z-10">Back to Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          
          {/* Left Side - Illustration & Features */}
          <div className="hidden lg:block space-y-8">
            {/* Hero Section */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 bg-orange-100 px-4 py-2 rounded-full">
                <Sparkles className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-semibold text-orange-700">Trusted by 10,000+ Customers</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight">
                Shop Premium
                <br />
                <span className="bg-gradient-to-r from-orange-600 to-orange-700 bg-clip-text text-transparent">Construction Materials</span>
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed">
                Login to access exclusive deals, track orders, and enjoy seamless shopping experience.
              </p>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="group bg-white rounded-2xl p-5 border-2 border-gray-200 hover:border-orange-400 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">100% Genuine</h3>
                <p className="text-sm text-gray-600">Quality assured products</p>
              </div>
              
              <div className="group bg-white rounded-2xl p-5 border-2 border-gray-200 hover:border-orange-400 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <Truck className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">Fast Delivery</h3>
                <p className="text-sm text-gray-600">24-48 hours shipping</p>
              </div>
              
              <div className="group bg-white rounded-2xl p-5 border-2 border-gray-200 hover:border-orange-400 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">Best Prices</h3>
                <p className="text-sm text-gray-600">Guaranteed lowest rates</p>
              </div>
              
              <div className="group bg-white rounded-2xl p-5 border-2 border-gray-200 hover:border-orange-400 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <Star className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">4.8+ Rated</h3>
                <p className="text-sm text-gray-600">Highly reviewed service</p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-8 pt-4">
              <div>
                <div className="text-3xl font-extrabold text-gray-900">500+</div>
                <div className="text-sm text-gray-600">Products</div>
              </div>
              <div className="h-12 w-px bg-gray-300"></div>
              <div>
                <div className="text-3xl font-extrabold text-gray-900">10K+</div>
                <div className="text-sm text-gray-600">Customers</div>
              </div>
              <div className="h-12 w-px bg-gray-300"></div>
              <div>
                <div className="text-3xl font-extrabold text-gray-900">4.8</div>
                <div className="text-sm text-gray-600">Rating</div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form with Scale-in Animation */}
          <div 
            className="w-full"
            style={{ animation: mounted ? 'scaleIn 0.8s ease-out 0.3s both' : 'none' }}
          >
            <Card className="shadow-2xl border-2 border-gray-200 rounded-3xl overflow-hidden bg-white/95 backdrop-blur-sm hover:shadow-[0_25px_60px_rgba(251,146,60,0.3)] transition-all duration-700 relative group/card">
              {/* Animated border glow */}
              <div 
                className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 via-purple-500 to-orange-500 opacity-0 group-hover/card:opacity-20 blur-xl transition-opacity duration-700 rounded-3xl"
                style={{ backgroundSize: '200% 100%', animation: 'shimmer 3s infinite' }}
              />
              
              <CardHeader className="text-center bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 text-white p-8 relative overflow-hidden">
                {/* Animated Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-400/20 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                
                {/* Floating icons */}
                <div className="absolute top-4 left-4 opacity-20">
                  <Zap className="h-6 w-6 text-white animate-bounce" />
                </div>
                <div className="absolute top-4 right-4 opacity-20">
                  <TrendingUp className="h-6 w-6 text-white animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
                
                <div className="relative z-10">
                  <div className="mx-auto w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-4 shadow-xl hover:scale-110 hover:rotate-12 transition-all duration-500 cursor-pointer group/icon">
                    <ShoppingCart className="h-10 w-10 text-white group-hover/icon:scale-110 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent rounded-2xl opacity-0 group-hover/icon:opacity-100 transition-opacity duration-300"></div>
                  </div>
                  <CardTitle className="text-3xl font-extrabold mb-2 relative">
                    Customer Login
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-20 h-1 bg-white/50 rounded-full"></div>
                  </CardTitle>
                  <CardDescription className="text-orange-100 text-base">
                    Access your shopping account
                  </CardDescription>
                </div>
              </CardHeader>
              
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email Field with Focus Animation */}
                  <div className="space-y-2 group/field">
                    <Label htmlFor="email" className="flex items-center text-gray-700 font-semibold text-sm transition-colors duration-300">
                      <Mail className="h-4 w-4 mr-2 text-orange-600 group-hover/field:scale-125 transition-transform duration-300" />
                      Email Address
                    </Label>
                    <div className="relative">
                      {/* Focus glow effect */}
                      <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl blur opacity-0 group-hover/field:opacity-30 transition-opacity duration-500"></div>
                      
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="relative h-12 pl-4 pr-12 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300 text-base hover:border-orange-300"
                        placeholder="your.email@example.com"
                        required
                      />
                      <Mail className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-hover/field:text-orange-500 transition-colors duration-300" />
                    </div>
                  </div>
                  
                  {/* Password Field with Focus Animation */}
                  <div className="space-y-2 group/field">
                    <Label htmlFor="password" className="flex items-center text-gray-700 font-semibold text-sm transition-colors duration-300">
                      <Lock className="h-4 w-4 mr-2 text-orange-600 group-hover/field:scale-125 transition-transform duration-300" />
                      Password
                    </Label>
                    <div className="relative">
                      {/* Focus glow effect */}
                      <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-orange-600 rounded-xl blur opacity-0 group-hover/field:opacity-30 transition-opacity duration-500"></div>
                      
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="relative h-12 pl-4 pr-12 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-300 text-base hover:border-orange-300"
                        placeholder="Enter your password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-600 transition-all duration-300 hover:scale-110"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>
                  
                  {error && (
                    <Alert variant="destructive" className="border-2 border-red-200 bg-red-50 rounded-xl">
                      <AlertDescription className="text-red-800 font-medium">{error}</AlertDescription>
                    </Alert>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold text-base rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 relative overflow-hidden group/btn" 
                    disabled={loading}
                    style={{ animation: mounted ? 'glow 2s ease-in-out infinite' : 'none' }}
                  >
                    {/* Shimmer effect on button */}
                    <div 
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 group-hover/btn:translate-x-full transition-transform duration-1000"
                      style={{ backgroundSize: '200% 100%' }}
                    />
                    
                    {loading ? (
                      <div className="flex items-center gap-2 relative z-10">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Signing in...
                      </div>
                    ) : (
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        Sign In to Shop
                        <ArrowLeft className="h-4 w-4 rotate-180 group-hover/btn:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </Button>
                </form>
                
                {/* Registration Link */}
                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    New customer?{' '}
                    <Link href="/auth/register" className="text-orange-600 hover:text-orange-700 font-bold transition-colors">
                      Create your account
                    </Link>
                  </p>
                </div>

                {/* Features */}
                <div className="mt-6 p-5 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-xl border-2 border-orange-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Package className="h-5 w-5 text-orange-600" />
                    <h4 className="text-sm font-bold text-gray-900">Why shop with us?</h4>
                  </div>
                  <div className="space-y-2.5 text-sm text-gray-700">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="font-medium">Quality construction materials</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="font-medium">Fast delivery across Rajasthan</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="font-medium">Best prices guaranteed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                      <span className="font-medium">24/7 customer support</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Additional Links */}
            <div className="mt-6 text-center space-y-2">
              <p className="text-sm text-gray-600">
                Are you a seller?{' '}
                <Link href="/auth/login" className="text-orange-600 hover:text-orange-700 font-bold transition-colors">
                  Seller Login
                </Link>
              </p>
              <p className="text-sm text-gray-600">
                Need help?{' '}
                <Link href="/contact" className="text-orange-600 hover:text-orange-700 font-bold transition-colors">
                  Contact Support
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
