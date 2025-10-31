'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Home, 
  Mail, 
  Phone, 
  MapPin, 
  Send,
  Package,
  ShoppingBag,
  Info,
  FileText,
  HelpCircle,
  Shield,
  Truck,
  Award,
  Star,
  Clock,
  Sparkles,
  ChevronRight,
  Heart,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Youtube
} from 'lucide-react'
import { useState } from 'react'

export function Footer() {
  const [email, setEmail] = useState('')

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Subscribe:', email)
    setEmail('')
  }

  return (
    <footer className="relative bg-gradient-to-b from-white via-gray-50 to-gray-100 border-t border-gray-200">
      {/* Top Wave Decoration */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500 to-transparent"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Premium Stats Bar */}
        <div className="py-8 border-b border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="group relative bg-white rounded-2xl p-4 border-2 border-gray-100 hover:border-orange-300 hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <Truck className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Fast Delivery</p>
                  <p className="text-sm font-bold text-gray-900">24-48 Hours</p>
                </div>
              </div>
            </div>

            <div className="group relative bg-white rounded-2xl p-4 border-2 border-gray-100 hover:border-green-300 hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Secure Payment</p>
                  <p className="text-sm font-bold text-gray-900">100% Safe</p>
                </div>
              </div>
            </div>

            <div className="group relative bg-white rounded-2xl p-4 border-2 border-gray-100 hover:border-purple-300 hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <Award className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">Premium Quality</p>
                  <p className="text-sm font-bold text-gray-900">ISO Certified</p>
                </div>
              </div>
            </div>

            <div className="group relative bg-white rounded-2xl p-4 border-2 border-gray-100 hover:border-blue-300 hover:shadow-lg transition-all duration-300 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <Clock className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium">24/7 Support</p>
                  <p className="text-sm font-bold text-gray-900">Always Here</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Content - Clean & Minimal */}
        <div className="py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 md:gap-12">
            {/* Brand Section - Larger Space */}
            <div className="lg:col-span-5">
              <Link href="/" className="inline-flex items-center gap-3 group mb-6">
                <div className="relative p-2.5 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                  <Home className="h-6 w-6 text-white" />
                </div>
                <div>
                  <span className="text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
                    Shri Karni
                  </span>
                  <div className="text-xs text-gray-500 -mt-1">Home Solutions</div>
                </div>
              </Link>
              
              <p className="text-gray-600 text-sm leading-relaxed mb-6 max-w-md">
                Your trusted partner for premium construction materials. Transforming spaces with quality products and exceptional service since 2018.
              </p>

              {/* Newsletter - Inline Compact */}
              <div className="mb-6">
                <p className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-orange-500" />
                  Get Exclusive Deals
                </p>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    className="h-11 text-sm bg-white border-2 border-gray-200 focus:border-orange-400 rounded-xl"
                    required
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all duration-300 h-11"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>

              {/* Contact Info - Compact Cards */}
              <div className="space-y-2">
                <a href="tel:+919876543210" className="flex items-center gap-3 text-gray-600 hover:text-orange-600 transition-colors group">
                  <div className="w-9 h-9 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl flex items-center justify-center group-hover:from-orange-500 group-hover:to-orange-600 transition-all duration-300">
                    <Phone className="h-4 w-4 text-orange-600 group-hover:text-white" />
                  </div>
                  <span className="text-sm font-medium">+91 98765 43210</span>
                </a>
                
                <a href="mailto:info@shrikarni.com" className="flex items-center gap-3 text-gray-600 hover:text-orange-600 transition-colors group">
                  <div className="w-9 h-9 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl flex items-center justify-center group-hover:from-orange-500 group-hover:to-orange-600 transition-all duration-300">
                    <Mail className="h-4 w-4 text-orange-600 group-hover:text-white" />
                  </div>
                  <span className="text-sm font-medium">info@shrikarni.com</span>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="h-px w-6 bg-gradient-to-r from-orange-500 to-transparent"></div>
                Shop
              </h4>
              <ul className="space-y-2.5">
                {[
                  { name: 'All Products', href: '/', icon: Package },
                  { name: 'Categories', href: '/categories', icon: ShoppingBag },
                  { name: 'New Arrivals', href: '/', icon: Sparkles },
                  { name: 'Best Sellers', href: '/', icon: Star },
                ].map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href}
                      className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-all duration-300 group text-sm"
                    >
                      <link.icon className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                      <span className="group-hover:translate-x-0.5 transition-transform">{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div className="lg:col-span-2">
              <h4 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="h-px w-6 bg-gradient-to-r from-orange-500 to-transparent"></div>
                Company
              </h4>
              <ul className="space-y-2.5">
                {[
                  { name: 'About Us', href: '/shrkarni-premium/about', icon: Info },
                  { name: 'Contact', href: '/', icon: Mail },
                  { name: 'Careers', href: '/', icon: HelpCircle },
                  { name: 'Blog', href: '/', icon: FileText },
                ].map((link) => (
                  <li key={link.name}>
                    <Link 
                      href={link.href}
                      className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-all duration-300 group text-sm"
                    >
                      <link.icon className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                      <span className="group-hover:translate-x-0.5 transition-transform">{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Support & Social */}
            <div className="lg:col-span-3">
              <h4 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="h-px w-6 bg-gradient-to-r from-orange-500 to-transparent"></div>
                Connect
              </h4>
              
              {/* Social Media - Modern Pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {[
                  { icon: Facebook, name: 'Facebook', color: 'bg-blue-500' },
                  { icon: Instagram, name: 'Instagram', color: 'bg-pink-500' },
                  { icon: Twitter, name: 'Twitter', color: 'bg-sky-500' },
                  { icon: Youtube, name: 'YouTube', color: 'bg-red-500' },
                  { icon: Linkedin, name: 'LinkedIn', color: 'bg-blue-700' },
                ].map((social) => (
                  <a
                    key={social.name}
                    href="#"
                    aria-label={social.name}
                    className={`group w-9 h-9 ${social.color} hover:shadow-lg rounded-xl flex items-center justify-center transition-all duration-300 hover:scale-110`}
                  >
                    <social.icon className="h-4 w-4 text-white" />
                  </a>
                ))}
              </div>

              {/* Trust Badges - Horizontal */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                  <Shield className="h-4 w-4 text-green-600" />
                  <span className="text-xs font-semibold text-green-900">Secure Shopping</span>
                </div>
                <div className="flex items-center gap-2 bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-200">
                  <Award className="h-4 w-4 text-yellow-600" />
                  <span className="text-xs font-semibold text-yellow-900">ISO Certified</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar - Minimal & Clean */}
        <div className="border-t border-gray-200 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p className="text-gray-600">
              © {new Date().getFullYear()} <span className="font-semibold text-gray-900">Shri Karni Home Solutions</span>. All rights reserved.
            </p>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Made with</span>
                <Heart className="h-4 w-4 text-red-500 fill-red-500 animate-pulse" />
                <span className="text-gray-500">in India</span>
              </div>

              {/* Payment Methods - Compact */}
              <div className="flex items-center gap-2">
                {['VISA', 'MC', 'UPI'].map((method) => (
                  <div key={method} className="bg-gray-100 px-2 py-1 rounded text-xs font-bold text-gray-700">
                    {method}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
