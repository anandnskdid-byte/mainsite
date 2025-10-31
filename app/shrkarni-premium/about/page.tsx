import Image from 'next/image'
import { BadgeCheck, Handshake, ShieldCheck, Sparkles, Star, Award, Users, Package, TrendingUp, Heart, Zap, Phone, MapPin, Clock, CheckCircle, Target, Eye, Lightbulb, Building2, Truck, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export const metadata = {
  title: 'About | Shri Karni Home Solutions',
  description:
    'Shri Karni Home Solutions — Trusted store for Tiles, Sanitary, Paints, Hardware and more. Premium quality, fair pricing, and reliable service in your city.',
  openGraph: {
    title: 'About | Shri Karni Home Solutions',
    description:
      'Shri Karni Home Solutions — Trusted store for Tiles, Sanitary, Paints, Hardware and more. Premium quality, fair pricing, and reliable service in your city.',
    images: [{ url: '/owner.jpeg' }]
  }
}

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-orange-50">
      {/* Enhanced Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-orange-500 to-orange-600 text-white">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
              {/* Left Content */}
              <div className="text-center lg:text-left">
                <Badge className="mb-4 bg-white/20 text-white hover:bg-white/30 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
                  <Building2 className="h-4 w-4 mr-2" />
                  Established 2018
                </Badge>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                  About <span className="text-yellow-300">Shri Karni</span>
                  <br />Home Solutions
                </h1>
                <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto lg:mx-0">
                  Your trusted destination for <span className="font-bold text-yellow-300">premium home improvement products</span> — Tiles, Sanitary, Paints, Hardware, and more. We combine quality, affordability, and exceptional service to transform your spaces.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link href="/shrkarni-premium">
                    <Button size="lg" className="bg-white text-orange-600 hover:bg-yellow-50 font-bold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                      <Sparkles className="h-5 w-5 mr-2" />
                      Explore Premium
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 font-bold backdrop-blur-sm">
                      <Phone className="h-5 w-5 mr-2" />
                      Get a Quote
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Right Image */}
              <div className="relative">
                <div className="relative mx-auto max-w-lg">
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/30 via-white/20 to-transparent blur-3xl rounded-3xl"></div>
                  
                  {/* Image Container */}
                  <div className="relative rounded-3xl overflow-hidden border-4 border-white/30 shadow-2xl backdrop-blur-sm transform hover:scale-105 transition-transform duration-500">
                    <Image
                      src="/owner.jpeg"
                      alt="Founder of Shri Karni Home Solutions"
                      width={720}
                      height={840}
                      className="w-full h-auto object-cover"
                      priority
                    />
                  </div>
                  
                  {/* Founder Badge */}
                  <div className="absolute -bottom-4 -right-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-orange-900 px-6 py-3 rounded-2xl shadow-xl font-bold text-lg animate-pulse">
                    <Award className="h-5 w-5 inline-block mr-2" />
                    Founder
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-20">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white"/>
          </svg>
        </div>
      </section>

      {/* Enhanced Promise/Values Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-20 bg-gradient-to-br from-orange-50 via-white to-yellow-50">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-2 text-sm font-semibold mb-4">
              ✨ WHAT SETS US APART
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Our <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Promise</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              We're committed to delivering excellence in every aspect of our service
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            <ValueCard 
              icon={<BadgeCheck className="h-6 w-6" />} 
              title="Assured Quality" 
              desc="We hand-pick brands and products that pass strict reliability checks for lasting performance." 
              color="green"
            />
            <ValueCard 
              icon={<Handshake className="h-6 w-6" />} 
              title="Honest Pricing" 
              desc="Transparent rates and value-first recommendations tailored for every budget and requirement." 
              color="blue"
            />
            <ValueCard 
              icon={<ShieldCheck className="h-6 w-6" />} 
              title="Dependable Service" 
              desc="From selection to delivery — smooth, timely and friendly support at every step of your journey." 
              color="purple"
            />
            <ValueCard 
              icon={<Truck className="h-6 w-6" />} 
              title="Fast Delivery" 
              desc="Quick and reliable delivery service with real-time tracking for your peace of mind." 
              color="orange"
            />
            <ValueCard 
              icon={<Heart className="h-6 w-6" />} 
              title="Customer First" 
              desc="Your satisfaction is our priority. We go the extra mile to ensure you're delighted." 
              color="red"
            />
            <ValueCard 
              icon={<Globe className="h-6 w-6" />} 
              title="Pan-India Brands" 
              desc="Access to the best national and international brands under one roof." 
              color="indigo"
            />
          </div>
        </div>
      </section>

      {/* Enhanced Story / Timeline */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-20 bg-white">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-2 text-sm font-semibold mb-4">
              📈 OUR JOURNEY
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Our <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Story</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              A journey of passion, dedication, and commitment to excellence
            </p>
          </div>
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-orange-500 via-orange-400 to-orange-500"></div>
            
            <div className="space-y-8">
              <TimelineItem 
                year="2018" 
                title="Founded with a Vision" 
                text="Started with a simple goal — make premium home solutions accessible to everyone in our community." 
                side="left"
              />
              <TimelineItem 
                year="2019" 
                title="Category Expansion" 
                text="Added comprehensive range of tiles, sanitary, paints and hardware from India's most trusted brands." 
                side="right"
              />
              <TimelineItem 
                year="2021" 
                title="Premium Curation" 
                text="Launched our curated premium lineup designed for discerning customers seeking the finest quality." 
                side="left"
              />
              <TimelineItem 
                year="2023" 
                title="Enhanced Experience" 
                text="Streamlined delivery processes, strengthened after-sales support, and introduced expert design guidance." 
                side="right"
              />
              <TimelineItem 
                year="2024" 
                title="Digital Transformation" 
                text="Launched our comprehensive online platform for seamless shopping and customer service experience." 
                side="left"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Statistics Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-20 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-2 text-sm font-semibold mb-4">
              🏆 OUR ACHIEVEMENTS
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Numbers That <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Speak</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our journey of excellence reflected in numbers
            </p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCard 
              icon={<TrendingUp className="h-8 w-8" />}
              value="6+" 
              label="Years of Trust" 
              color="orange"
              delay="0ms"
            />
            <StatCard 
              icon={<Package className="h-8 w-8" />}
              value="1500+" 
              label="Products" 
              color="blue"
              delay="100ms"
            />
            <StatCard 
              icon={<Users className="h-8 w-8" />}
              value="1200+" 
              label="Happy Customers" 
              color="green"
              delay="200ms"
            />
            <StatCard 
              icon={<Award className="h-8 w-8" />}
              value="15+" 
              label="Trusted Brands" 
              color="purple"
              delay="300ms"
            />
          </div>
        </div>
      </section>

      {/* Enhanced Brands / Partners Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-2 text-sm font-semibold mb-4">
              🤝 PARTNERSHIPS
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              Trusted <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Brands</span> & Partners
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We partner with India's most trusted and premium brands
            </p>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {[
              { name: 'Sakarni', tagline: 'Premium Stainers' },
              { name: 'Asian Paints', tagline: 'Paint Solutions' },
              { name: 'Kajaria', tagline: 'Tiles & Ceramics' },
              { name: 'Cera', tagline: 'Sanitary Ware' },
              { name: 'Hettich', tagline: 'Hardware' }
            ].map((brand, index) => (
              <Card 
                key={brand.name} 
                className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 border-2 border-gray-200 hover:border-orange-300 text-center cursor-pointer"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div className="h-20 flex items-center justify-center mb-3">
                    <p className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">{brand.name}</p>
                  </div>
                  <p className="text-xs text-gray-500 group-hover:text-orange-500 transition-colors">{brand.tagline}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Testimonials Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-20 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-12">
            <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-200 px-4 py-2 text-sm font-semibold mb-4">
              ⭐ TESTIMONIALS
            </Badge>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">
              What Our <span className="bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">Customers</span> Say
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Trusted by thousands of satisfied customers across the region
            </p>
          </div>
                
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { quote: 'Premium products and genuine guidance. The team helped me choose the perfect tiles for my home renovation.', author: 'Rohit S.', role: 'Homeowner' },
              { quote: 'Timely delivery and fair pricing — highly recommended! Best construction materials store in the city.', author: 'Neha G.', role: 'Interior Designer' },
              { quote: 'Great variety and exceptional service. Smooth experience from selection to installation support.', author: 'Amit K.', role: 'Contractor' }
            ].map((testimonial, index) => (
              <Card 
                key={index} 
                className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-2 border-gray-200 hover:border-orange-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-100 rounded-full blur-3xl opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
                <CardContent className="p-6 relative z-10">
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-5 w-5 fill-yellow-500 text-yellow-500" />
                    ))}
                  </div>
                  <p className="text-gray-700 text-base mb-6 leading-relaxed">"{testimonial.quote}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                      {testimonial.author.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{testimonial.author}</p>
                      <p className="text-sm text-gray-500">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Visit Store / CTA Section */}
      <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-20 bg-gradient-to-br from-orange-600 via-orange-500 to-orange-600 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-300 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="mx-auto max-w-6xl relative z-10">
          <Card className="border-0 shadow-2xl overflow-hidden">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                {/* Store Info */}
                <div className="lg:col-span-2 p-6 md:p-10 bg-gradient-to-br from-white to-orange-50">
                  <Badge className="bg-orange-600 text-white mb-4 px-4 py-2">
                    <Building2 className="h-4 w-4 mr-2 inline-block" />
                    Visit Us
                  </Badge>
                  <h3 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-4">
                    Visit Our <span className="text-orange-600">Store</span>
                  </h3>
                  <p className="text-lg text-gray-700 mb-6">
                    Experience our wide range of products in person
                  </p>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Address</p>
                        <p className="text-gray-600">Shri Karni Home Solutions, [Your Address], City, Pincode</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <Clock className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Store Hours</p>
                        <p className="text-gray-600">Monday – Sunday: 10:00 AM – 8:00 PM</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center flex-shrink-0">
                        <Phone className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Contact</p>
                        <p className="text-gray-600">+91 XXXXXXXXXX</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* CTA Buttons */}
                <div className="bg-gradient-to-br from-orange-600 to-orange-700 p-6 md:p-10 flex flex-col justify-center">
                  <h4 className="text-xl font-bold text-white mb-6">Get in Touch</h4>
                  <div className="space-y-3">
                    <Link href="tel:+91XXXXXXXXXX" className="block">
                      <Button size="lg" className="w-full bg-white text-orange-600 hover:bg-yellow-50 font-bold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                        <Phone className="h-5 w-5 mr-2" />
                        Call Now
                      </Button>
                    </Link>
                    <Link href="/contact" className="block">
                      <Button size="lg" variant="outline" className="w-full border-2 border-white text-white hover:bg-white/10 font-bold backdrop-blur-sm">
                        <MapPin className="h-5 w-5 mr-2" />
                        Get Directions
                      </Button>
                    </Link>
                    <Link href="/shrkarni-premium" className="block">
                      <Button size="lg" variant="outline" className="w-full border-2 border-white text-white hover:bg-white/10 font-bold backdrop-blur-sm">
                        <Package className="h-5 w-5 mr-2" />
                        View Products
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  )
}

function ValueCard({ icon, title, desc, color }: { icon: React.ReactNode; title: string; desc: string; color: string }) {
  const colorMap: Record<string, string> = {
    green: 'from-green-500 to-green-600 bg-green-100 text-green-600 border-green-200',
    blue: 'from-blue-500 to-blue-600 bg-blue-100 text-blue-600 border-blue-200',
    purple: 'from-purple-500 to-purple-600 bg-purple-100 text-purple-600 border-purple-200',
    orange: 'from-orange-500 to-orange-600 bg-orange-100 text-orange-600 border-orange-200',
    red: 'from-red-500 to-red-600 bg-red-100 text-red-600 border-red-200',
    indigo: 'from-indigo-500 to-indigo-600 bg-indigo-100 text-indigo-600 border-indigo-200',
  }
  const colors = colorMap[color] || colorMap.green
  
  return (
    <Card className="group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 border-2 border-gray-200 hover:border-orange-300">
      <CardContent className="p-6">
        <div className={`inline-flex items-center justify-center h-14 w-14 rounded-xl bg-gradient-to-br ${colors.split(' ')[0]} ${colors.split(' ')[1]} shadow-md mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <div className="text-white">{icon}</div>
        </div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
        <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
      </CardContent>
    </Card>
  )
}

function TimelineItem({ year, title, text, side }: { year: string; title: string; text: string; side: string }) {
  return (
    <div className={`flex items-center mb-8 ${side === 'right' ? 'md:flex-row-reverse' : ''}`}>
      <div className="flex-1 ${side === 'right' ? 'md:text-right md:pr-8' : 'md:pl-8'}">
        <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2 border-orange-200">
          <CardContent className="p-5">
            <Badge className="bg-orange-600 text-white mb-2">{year}</Badge>
            <h3 className="font-bold text-gray-900 text-lg mb-2">{title}</h3>
            <p className="text-sm text-gray-600">{text}</p>
          </CardContent>
        </Card>
      </div>
      <div className="absolute left-4 md:left-1/2 h-4 w-4 rounded-full bg-orange-500 border-4 border-white shadow-lg transform -translate-x-1/2 z-10"></div>
    </div>
  )
}

function StatCard({ icon, value, label, color, delay }: { icon: React.ReactNode; value: string; label: string; color: string; delay: string }) {
  const colorMap: Record<string, string> = {
    orange: 'from-orange-500 to-orange-600',
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
  }
  const gradient = colorMap[color] || colorMap.orange
  
  return (
    <Card 
      className="group text-center hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border-2 border-gray-200 hover:border-orange-300 relative overflow-hidden"
      style={{ animationDelay: delay }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      <CardContent className="p-6 relative z-10">
        <div className={`inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
          {icon}
        </div>
        <p className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent mb-2">{value}</p>
        <p className="text-sm font-semibold text-gray-600">{label}</p>
      </CardContent>
    </Card>
  )
}
