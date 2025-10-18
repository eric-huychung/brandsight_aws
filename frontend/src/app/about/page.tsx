"use client";

import type React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Linkedin,
  Youtube,
  GraduationCap,
  MapPin,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Instagram,
} from "lucide-react";
import { TopNav } from "@/components/top-nav";
import { Footer } from "@/components/footer";
import { useState, useEffect } from "react";
import Image from "next/image";

function TestimonialsCarousel() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    {
      id: 1,
      name: "Sarah Chen",
      company: "TechStart Inc.",
      role: "Marketing Director",
      quote:
        "BrandSight helped us discover how AI tools were misrepresenting our brand. The insights were eye-opening and actionable.",
    },
    {
      id: 2,
      name: "Michael Rodriguez",
      company: "GrowthLab",
      role: "CEO",
      quote:
        "Finally, visibility into how AI sees our brand! BrandSight's monitoring caught issues we never knew existed.",
    },
    {
      id: 3,
      name: "Emily Johnson",
      company: "Digital Dynamics",
      role: "Brand Manager",
      quote:
        "The AI readability analysis transformed how we structure our content. Our brand presence improved dramatically.",
    },
    {
      id: 4,
      name: "David Park",
      company: "InnovateCorp",
      role: "VP Marketing",
      quote:
        "BrandSight's real-time monitoring gives us the confidence that our brand is accurately represented across AI platforms.",
    },
    {
      id: 5,
      name: "Lisa Thompson",
      company: "NextGen Solutions",
      role: "CMO",
      quote:
        "The sentiment analysis feature helped us understand exactly how AI interprets our brand messaging. Invaluable insights!",
    },
  ];

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentTestimonial(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  // Auto-advance testimonials
  useEffect(() => {
    const timer = setInterval(nextTestimonial, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative max-w-4xl mx-auto">
      {/* Main testimonial card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-500 relative overflow-hidden">
        {/* Decorative gradient background */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400"></div>

        {/* Quote content */}
        <div className="text-center mb-6">
          <div className="text-4xl text-gray-300 mb-4">"</div>
          <p className="text-lg text-gray-700 leading-relaxed font-normal mb-6 animate-fade-in">
            {testimonials[currentTestimonial].quote}
          </p>
          <div className="text-4xl text-gray-300 rotate-180">"</div>
        </div>

        {/* Client info */}
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-sm">
              {testimonials[currentTestimonial].name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </span>
          </div>
          <h4 className="font-semibold text-gray-900 text-lg">
            {testimonials[currentTestimonial].name}
          </h4>
          <p className="text-sm text-gray-600">
            {testimonials[currentTestimonial].role}
          </p>
          <p className="text-sm text-gray-500 font-medium">
            {testimonials[currentTestimonial].company}
          </p>
        </div>

        {/* Navigation arrows */}
        <button
          onClick={prevTestimonial}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors opacity-70 hover:opacity-100"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <button
          onClick={nextTestimonial}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors opacity-70 hover:opacity-100"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Slide indicators */}
      <div className="flex justify-center gap-2 mt-6">
        {testimonials.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentTestimonial(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentTestimonial
                ? "bg-purple-500 scale-110 shadow-lg"
                : "bg-gray-300 hover:bg-gray-400"
            }`}
          />
        ))}
      </div>

      {/* Floating decorative elements */}
      <div className="absolute -top-6 -left-6 w-4 h-4 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full animate-pulse"></div>
      <div className="absolute -bottom-6 -right-6 w-5 h-5 bg-gradient-to-r from-blue-200 to-purple-200 rounded-full animate-bounce"></div>
      <div className="absolute top-1/4 -left-8 w-3 h-3 bg-gradient-to-r from-pink-200 to-orange-200 rounded-full animate-ping"></div>
      <div className="absolute top-3/4 -right-8 w-4 h-4 bg-gradient-to-r from-green-200 to-blue-200 rounded-full animate-pulse"></div>
    </div>
  );
}

export default function AboutPage() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Simple image carousel data
  const carouselImages = [
    {
      id: 1,
      src: "/pitch-video.png",
      alt: "AI Brand Monitoring Pitch",
    },
    {
      id: 2,
      src: "/uw-monument.png",
      alt: "University of Washington Monument",
    },
    {
      id: 3,
      src: "/coding-setup.png",
      alt: "Coding Setup",
    },
    {
      id: 4,
      src: "/seattle-skyline.png",
      alt: "Seattle Skyline",
    },
  ];

  const nextSlide = () => {
    setCurrentSlide(
      (prev) => (prev + 1) % Math.ceil(carouselImages.length / 3)
    );
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) =>
        (prev - 1 + Math.ceil(carouselImages.length / 3)) %
        Math.ceil(carouselImages.length / 3)
    );
  };



  return (
    <div className="min-h-screen bg-white">
      <TopNav />

      {/* Hero Section with proper alignment */}
      <section className="hero-gradient relative overflow-hidden">
        {/* Floating geometric shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full animate-float-slow"></div>
          <div className="absolute top-40 right-20 w-16 h-16 bg-white/5 rounded-lg rotate-45 animate-float-medium"></div>
          <div className="absolute bottom-32 left-1/4 w-12 h-12 bg-white/10 rounded-full animate-float-fast"></div>
          <div className="absolute top-1/3 right-1/3 w-8 h-8 bg-white/15 rounded-full animate-pulse"></div>
        </div>

        <div className="container mx-auto px-4 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[60vh] relative z-10">
            {/* Column 1: Hero Text Content */}
            <div className="flex flex-col justify-center">
              <h1 className="text-5xl font-bold text-black mb-6 leading-tight">
                About BrandSight
              </h1>
              <p className="text-xl text-gray-700 mb-8 leading-relaxed font-normal">
                Built to give brands a competitive advantage in the age of AI.
                We provide the intelligence to go beyond visibility and give you
                the foresight to cut through and set the standard.
              </p>
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-700 font-medium">
                    Built in Seattle
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-700 font-medium">
                    UW Graduate
                  </span>
                </div>
              </div>
            </div>

            {/* Column 2: Visual Content - Instagram-style posts and animations */}
            <div className="relative flex items-center justify-center">
              {/* Main Instagram-style post mockup */}
              <div className="bg-white rounded-2xl shadow-2xl p-6 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">E</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Eric</p>
                    <p className="text-xs text-gray-500">Seattle, WA</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl h-48 mb-4 flex items-center justify-center relative overflow-hidden">
                  <Image
                    src="/pitch-video.png"
                    alt="AI Brand Monitoring Pitch"
                    fill
                    className="object-cover rounded-xl"
                  />
                </div>
                <p className="text-sm text-gray-700 mb-3">
                  🚀 Excited to share my latest project - AI brand monitoring
                  for the future! #TechLife #AI #Seattle
                </p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>2 hours ago</span>
                  <div className="flex items-center gap-4">
                    <span>❤️ 42</span>
                    <span>💬 8</span>
                  </div>
                </div>
              </div>

              {/* Secondary floating post with UW monument */}
              <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg p-4 w-48 transform -rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs">E</span>
                  </div>
                  <span className="text-xs font-medium">Eric</span>
                </div>
                <div className="bg-white rounded-lg h-24 mb-2 flex items-center justify-center relative overflow-hidden">
                  <Image
                    src="/uw-monument.png"
                    alt="University of Washington Monument"
                    fill
                    className="object-cover rounded-lg"
                  />
                </div>
                <p className="text-xs text-gray-600">
                  University of Washington 🎓
                </p>
              </div>

              {/* Third floating element */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-lg p-3 w-40 transform rotate-6 hover:rotate-0 transition-transform duration-500">
                <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg h-20 mb-2 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-700">AI</div>
                    <div className="text-xs text-gray-500">Brand Monitor</div>
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  💡 Innovation in progress
                </p>
              </div>

              {/* Animated connecting lines */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 400 300"
              >
                <path
                  d="M50,150 Q200,50 350,150"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="5,5"
                  className="animate-dash"
                />
                <path
                  d="M100,250 Q200,200 300,100"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="1"
                  fill="none"
                  strokeDasharray="3,3"
                  className="animate-dash-slow"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Simple Image Carousel Section - Full Page */}
      <section className="min-h-screen flex items-center justify-center py-32 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-6">
              Behind the Scenes
            </h2>
            <p className="text-xl text-gray-600 font-normal mb-8 max-w-2xl mx-auto">
              Follow my journey building BrandSight and exploring tech in
              Seattle
            </p>
            <Button
              variant="outline"
              className="inline-flex items-center gap-2 hover:bg-pink-50 hover:border-pink-300 bg-transparent text-lg px-6 py-3"
              asChild
            >
              <a
                href="https://www.instagram.com/brandsight.ai/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Instagram className="w-5 h-5 text-pink-600" />
                Follow our Instagram
              </a>
            </Button>
          </div>

          <div className="relative max-w-5xl mx-auto">
            {/* Image Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              {carouselImages
                .slice(currentSlide * 3, currentSlide * 3 + 3)
                .map((image, index) => (
                  <div
                    key={image.id}
                    className="relative aspect-square rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-shadow duration-300"
                  >
                    <Image
                      src={image.src || "/placeholder.svg"}
                      alt={image.alt}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
            </div>

            {/* Navigation */}
            {carouselImages.length > 3 && (
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={prevSlide}
                  className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-600" />
                </button>

                {/* Slide Indicators */}
                <div className="flex gap-3">
                  {Array.from({
                    length: Math.ceil(carouselImages.length / 3),
                  }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      className={`w-4 h-4 rounded-full transition-all duration-300 ${
                        index === currentSlide
                          ? "bg-purple-500 scale-110"
                          : "bg-gray-300"
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={nextSlide}
                  className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-gray-600" />
                </button>
              </div>
            )}

            {/* Decorative animated dots */}
            <div className="absolute -top-8 -left-8 w-6 h-6 bg-gradient-to-r from-pink-200 to-purple-200 rounded-full animate-pulse"></div>
            <div className="absolute -bottom-8 -right-8 w-5 h-5 bg-gradient-to-r from-blue-200 to-green-200 rounded-full animate-bounce"></div>
            <div className="absolute top-1/2 -left-12 w-3 h-3 bg-gradient-to-r from-yellow-200 to-orange-200 rounded-full animate-ping"></div>
            <div className="absolute top-1/4 -right-12 w-4 h-4 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Mission and Developer Section - Full Page */}
      <section className="min-h-screen flex items-center justify-center py-32 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-6">Our Story</h2>
            <p className="text-xl text-gray-600 font-normal max-w-3xl mx-auto">
              Learn about our mission and the developer behind
              BrandSight
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Company Overview */}
            <Card className="h-full border border-gray-200 shadow-sm">
              <CardHeader className="pb-6">
                <CardTitle className="text-3xl text-black font-semibold">
                  Our Mission
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-gray-700 leading-relaxed font-normal text-lg">
                  In a world of constant AI-driven change, your brand's presence
                  is too important to be left to chance. BrandSight was built to
                  provide the AI intelligence you need to not just react, but to
                  lead.
                </p>
                <p className="text-gray-700 leading-relaxed font-normal text-lg">
                  Our platform delivers the strategic foresight and actionable
                  insights to turn data into a competitive advantage and a clear
                  path to growth.
                </p>
                <div className="grid grid-cols-2 gap-6 mt-8">
                  <div className="text-center p-6 bg-orange-50 rounded-xl">
                    <h3 className="font-semibold text-[#232f3e] mb-2 text-lg">
                      Cut through
                    </h3>
                  </div>
                  <div className="text-center p-6 bg-blue-50 rounded-xl">
                    <h3 className="font-semibold text-[#232f3e] mb-2 text-lg">
                      Set the standard
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Developer Info */}
            <Card className="h-full border border-gray-200 shadow-sm">
              <CardHeader className="pb-6">
                <CardTitle className="text-3xl text-black font-semibold flex items-center gap-3">
                  <GraduationCap className="h-8 w-8 text-[#232f3e]" />
                  Meet the Developer
                </CardTitle>
                <CardDescription className="text-lg text-gray-600 font-normal">
                  Built by Eric Chung
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <MapPin className="h-5 w-5 text-gray-500" />
                  <span className="text-gray-600 font-normal text-lg">
                    Seattle, WA
                  </span>
                </div>
                <p className="text-gray-700 leading-relaxed font-normal text-lg">
                  Recent Computer Science & Engineering graduate from the
                  University of Washington.
                </p>
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h4 className="font-semibold text-[#232f3e] mb-3 text-lg">
                    Education
                  </h4>
                  <p className="text-gray-700 font-normal">
                    <strong>BS Computer Science & Engineering</strong>
                    <br />
                    University of Washington, Seattle
                  </p>
                </div>
                <div className="flex gap-4 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1 bg-transparent"
                    asChild
                  >
                    <a
                      href="https://www.linkedin.com/in/huychung/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Linkedin className="h-4 w-4 mr-2" />
                      LinkedIn
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      
      {/* Testimonials Section - Full Page */}
      {/* <section className="min-h-screen flex items-center justify-center py-32 px-4 bg-white border-t border-gray-100">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-6">
              Trusted by Our Trial Clients
            </h2>
            <p className="text-xl text-gray-600 font-normal max-w-2xl mx-auto">
              See what our 10+ trial clients are saying about BrandSight and how
              it's transforming their brand monitoring strategy
            </p>
          </div>

          <TestimonialsCarousel />
        </div>
      </section> */}

      {/* Contact & Feedback Section - Full Page */}
      <section className="min-h-screen flex items-center justify-center py-32 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-6">Get in Touch</h2>
            <p className="text-xl text-gray-600 font-normal max-w-2xl mx-auto">
              Have questions, feedback, or want to connect? I'd love to hear
              from you and discuss how BrandSight can help your business.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Quick Contact */}
            <Card className="h-full border border-gray-200 shadow-sm">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl text-black font-semibold flex items-center gap-3">
                  <Mail className="h-6 w-6 text-[#232f3e]" />
                  Quick Contact
                </CardTitle>
                <CardDescription className="text-lg text-gray-600 font-normal">
                  Reach out directly through these channels
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Button
                  variant="outline"
                  className="w-full justify-start h-16 hover:bg-orange-50 hover:border-orange-300 bg-transparent text-lg"
                  asChild
                >
                  <a href="mailto:echung.swe@gmail.com">
                    <Mail className="h-5 w-5 mr-4 text-[#232f3e]" />
                    <div className="text-left">
                      <div className="font-medium">Email</div>
                      <div className="text-sm text-gray-500">
                        brandsight.ai@gmail.com
                      </div>
                    </div>
                  </a>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start h-16 hover:bg-blue-50 hover:border-blue-300 bg-transparent text-lg"
                  asChild
                >
                  <a
                    href="https://www.linkedin.com/in/huychung/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Linkedin className="h-5 w-5 mr-4 text-blue-600" />
                    <div className="text-left">
                      <div className="font-medium">LinkedIn</div>
                      <div className="text-sm text-gray-500">
                        Professional Network
                      </div>
                    </div>
                  </a>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start h-16 hover:bg-red-50 hover:border-red-300 bg-transparent text-lg"
                  asChild
                >
                  <a
                    href="https://www.youtube.com/@brandsight_ai"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Youtube className="h-5 w-5 mr-4 text-red-600" />
                    <div className="text-left">
                      <div className="font-medium">YouTube</div>
                      <div className="text-sm text-gray-500">
                        Tech Content & Updates
                      </div>
                    </div>
                  </a>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start h-16 hover:bg-pink-50 hover:border-pink-300 bg-transparent text-lg"
                  asChild
                >
                  <a
                    href="https://www.instagram.com/brandsight.ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Instagram className="h-5 w-5 mr-4 text-pink-600" />
                    <div className="text-left">
                      <div className="font-medium">Instagram</div>
                      <div className="text-sm text-gray-500">
                        Behind the Scenes
                      </div>
                    </div>
                  </a>
                </Button>
              </CardContent>
            </Card>

            {/* Contact Form */}
            <Card className="h-full border border-gray-200 shadow-sm">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl text-black font-semibold flex items-center gap-3">
                  <MessageSquare className="h-6 w-6 text-[#232f3e]" />
                  Contact Us
                </CardTitle>
                <CardDescription className="text-lg text-gray-600 font-normal">
                  Share your thoughts, suggestions, or questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center">
                  <iframe 
                    src="https://docs.google.com/forms/d/e/1FAIpQLSdtHj7GPiojy_lvRMmgJqYxSk0vSS30tLuFINDCrDlHOS474g/viewform?embedded=true" 
                    width="100%" 
                    height={645} 
                    frameBorder="0" 
                    marginHeight={0} 
                    marginWidth={0}
                    title="Contact Form"
                    className="rounded-lg"
                  >
                    Loading…
                  </iframe>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
