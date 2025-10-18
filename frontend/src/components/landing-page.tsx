"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, BarChart3, Shield, Zap, CheckCircle, ArrowRight, Linkedin, Instagram, Youtube, Mail } from "lucide-react"
import AuthButtons from "@/components/auth-buttons"
import { useState } from "react"
import Image from "next/image"
import { SignInButton } from "@clerk/nextjs"

export default function LandingPage() {
  const [hoveredCard1, setHoveredCard1] = useState(false)
  const [expandedItems, setExpandedItems] = useState<{ [key: string]: boolean }>({})

  const toggleItem = (itemKey: string) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemKey]: !prev[itemKey]
    }))
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-300 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-center sm:justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 flex items-center justify-center">
              <Image 
                src="/brandsight-logo.png" 
                alt="BrandSight Logo" 
                width={32} 
                height={32}
                className="w-8 h-8 object-contain"
              />
            </div>
            <span className="text-xl font-semibold text-gray-900">BrandSight</span>
          </div>
          <div className="flex items-center space-x-4">
            <AuthButtons variant="header" />
          </div>
        </div>
      </header>

      {/* Hero Section - UPDATED */}
      <section className="hero-gradient h-[80vh] flex items-center">
        {/* 1.  The container is now a grid to create two columns on large screens (`lg:grid-cols-2`).
          2.  `items-center` vertically aligns the content of both columns.
          3.  `gap-16` adds space between the text and the new video component.
        */}
        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-16 items-center">
          {/* Column 1: Hero Text Content */}
          <div>
            <Badge className="mb-6 bg-orange-100 text-orange-700 hover:bg-orange-100 font-normal text-sm px-2 py-1">
              Cut through. Set the standard.
            </Badge>
            <h1 className="text-5xl font-bold text-black mb-6 leading-tight">
              AI Brand Intelligence
            </h1>
            <p className="text-xl text-gray-700 mb-8 leading-relaxed font-normal max-w-3xl">
              We give you the data to get ahead and become the new benchmark.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <AuthButtons variant="hero" />
            </div>
          </div>

          {/* Column 2: YouTube Video Component */}
          <div className="w-full max-w-2xl mx-auto">
            <div className="rounded-xl overflow-hidden shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl">
              <div className="relative" style={{ paddingTop: '56.25%' }}>
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src="https://www.youtube.com/embed/i35u3yQNIoQ?si=sfj5RVINmCzNHCEM9" // ✅ Using the EXACT src from the embed code you just provided.
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Why BrandSight Section */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Left Content Area */}
            <div className="text-left">
              <h2 className="text-4xl font-bold text-black mb-6">Why BrandSight?</h2>
              <p className="text-lg text-gray-700 leading-relaxed font-normal">
                In a world of constant AI-driven change, your brand can be lost or misrepresented. BrandSight gives you the intelligence to go beyond simple monitoring, providing the strategic advantage you need to cut through the noise and set the standard for what's next.
              </p>
            </div>

            {/* Right Content Area - Feature List */}
            <div className="space-y-0">
              <div className="border-b border-gray-200">
                <div 
                  className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                  onClick={() => toggleItem('visibility')}
                >
                  <span className="text-lg font-medium text-gray-900">Total Visibility</span>
                  <span className={`text-2xl text-gray-400 transition-transform duration-200 ${expandedItems['visibility'] ? 'rotate-45' : ''}`}>+</span>
                </div>
                {expandedItems['visibility'] && (
                  <div className="pb-4 px-4">
                    <p className="text-gray-600 text-sm leading-relaxed">
                      Get a complete view of how your brand is being represented in the new AI landscape.
                    </p>
                  </div>
                )}
              </div>
              
              <div className="border-b border-gray-200">
                <div 
                  className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                  onClick={() => toggleItem('insights')}
                >
                  <span className="text-lg font-medium text-gray-900">Actionable Insights</span>
                  <span className={`text-2xl text-gray-400 transition-transform duration-200 ${expandedItems['insights'] ? 'rotate-45' : ''}`}>+</span>
                </div>
                {expandedItems['insights'] && (
                  <div className="pb-4 px-4">
                    <p className="text-gray-600 text-sm leading-relaxed">
                      Turn data into a competitive advantage to drive growth and improve your brand's standing.
                    </p>
                  </div>
                )}
              </div>
              
              <div className="border-b border-gray-200">
                <div 
                  className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                  onClick={() => toggleItem('future')}
                >
                  <span className="text-lg font-medium text-gray-900">Future-Proof Your Brand</span>
                  <span className={`text-2xl text-gray-400 transition-transform duration-200 ${expandedItems['future'] ? 'rotate-45' : ''}`}>+</span>
                </div>
                {expandedItems['future'] && (
                  <div className="pb-4 px-4">
                    <p className="text-gray-600 text-sm leading-relaxed">
                      Move beyond just monitoring and get the tools to proactively shape your future.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-left mb-6">
            <h2 className="text-4xl font-bold text-black mb-4">Explore our solutions</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <SignInButton mode="modal">
              <Card
                className="aws-card group cursor-pointer h-full"
                onMouseEnter={() => setHoveredCard1(true)}
                onMouseLeave={() => setHoveredCard1(false)}
              >
                <CardHeader>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                    <Search className="w-6 h-6 text-[#232f3e]" />
                  </div>
                  <CardTitle className="text-xl text-black font-semibold">Monitor Platform</CardTitle>
                  <CardDescription className="text-gray-600 font-normal">
                    Track how your brand is mentioned across AI-generated content
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-2 mb-4 flex-1">
                    <li className="flex items-center text-sm text-gray-600 font-normal">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      Real-time AI mentions monitoring
                    </li>
                    <li className="flex items-center text-sm text-gray-600 font-normal">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      Sentiment & keyword analysis
                    </li>
                    <li className="flex items-center text-sm text-gray-600 font-normal">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      Website AI readability score
                    </li>
                  </ul>
                  <div className="flex justify-end items-center space-x-2 mt-auto">
                    {hoveredCard1 && <span className="text-sm text-gray-500">Curious?</span>}
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform duration-200" />
                  </div>
                </CardContent>
              </Card>
            </SignInButton>

            <div className="relative">
              <Card className="opacity-60 blur-sm pointer-events-none h-full">
                <CardHeader>
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center mb-4">
                    <BarChart3 className="w-6 h-6 text-gray-400" />
                  </div>
                  <CardTitle className="text-xl text-gray-400 font-semibold">AI Readability Analysis</CardTitle>
                  <CardDescription className="text-gray-400 font-normal">
                    Coming Soon...
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-2 mb-4 flex-1">
                    <li className="flex items-center text-sm text-gray-400 font-normal">
                      <CheckCircle className="w-4 h-4 text-gray-300 mr-2" />
                      Advanced AI content analysis
                    </li>
                    <li className="flex items-center text-sm text-gray-400 font-normal">
                      <CheckCircle className="w-4 h-4 text-gray-300 mr-2" />
                      Readability scoring & insights
                    </li>
                    <li className="flex items-center text-sm text-gray-400 font-normal">
                      <CheckCircle className="w-4 h-4 text-gray-300 mr-2" />
                      Content optimization recommendations
                    </li>
                  </ul>
                  <div className="flex justify-end items-center space-x-2 mt-auto">
                    <span className="text-sm text-gray-400">Coming Soon</span>
                    <ArrowRight className="w-5 h-5 text-gray-300" />
                  </div>
                </CardContent>
              </Card>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-white/80 backdrop-blur-sm rounded-lg px-6 py-3">
                  <p className="text-gray-700 text-lg font-semibold">Coming Soon...</p>
                </div>
              </div>
            </div>
          </div>

          
        </div>
      </section>

      {/* CTA Section - Updated Design */}
      <section className="py-16 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-300 to-orange-300 opacity-90"></div>
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Crect width='11' height='4' rx='2'/%3E%3Crect x='20' y='8' width='11' height='4' rx='2'/%3E%3Crect x='40' y='16' width='11' height='4' rx='2'/%3E%3Crect y='24' width='11' height='4' rx='2'/%3E%3Crect x='20' y='32' width='11' height='4' rx='2'/%3E%3Crect x='40' y='40' width='11' height='4' rx='2'/%3E%3Crect y='48' width='11' height='4' rx='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 text-center">
            <h2 className="text-4xl font-bold text-white mb-4">Contact Us</h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto font-normal">
              
            </p>
            <div className="flex flex-col items-center justify-center">
              <AuthButtons variant="cta" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer - UPDATED */}
      <footer className="py-6 px-4 bg-[#232f3e]">
        {/* Changed justify-center to sm:justify-between to spread content out */}
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 flex items-center justify-center">
              <Image 
                src="/brandsight_white_logo.png" 
                alt="BrandSight Logo" 
                width={32} 
                height={32}
                className="w-8 h-8 object-contain"
              />
            </div>
            <span className="text-xl font-semibold text-white">BrandSight</span>
          </div>

          {/* Replaced Github with Instagram and Youtube */}
          <div className="flex items-center space-x-6">
            <a
              href="https://www.linkedin.com/in/huychung/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors duration-200"
            >
              <Linkedin className="w-6 h-6" />
            </a>
            <a
              href="https://www.instagram.com/brandsight.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors duration-200"
            >
              <Instagram className="w-6 h-6" />
            </a>
            <a
              href="https://www.youtube.com/@brandsight_ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors duration-200"
            >
              <Youtube className="w-6 h-6" />
            </a>
            <a
              href="mailto:brandsight.ai@gmail.com"
              className="text-gray-400 hover:text-white transition-colors duration-200"
            >
              <Mail className="w-6 h-6" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}