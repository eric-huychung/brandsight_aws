"use client"

// 1. Imported the Instagram icon
import { Mail, Youtube, Linkedin, Instagram } from "lucide-react"

export function Footer() {
  return (
    <footer className="py-6 px-4 bg-[#232f3e] mt-auto">
      <div className="flex flex-col sm:flex-row items-center justify-end space-y-4 sm:space-y-0 px-4">
        <div className="flex items-center space-x-6">
          <a
            href="https://linkedin.com/in/echung-swe"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors duration-200"
          >
            <Linkedin className="w-6 h-6" />
          </a>
          <a
            href="https://www.youtube.com/@brandsight_ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors duration-200"
          >
            <Youtube className="w-6 h-6" />
          </a>
          
          {/* 2. Added the Instagram icon and link */}
          <a
            href="https://www.instagram.com/brandsight.ai/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors duration-200"
          >
            <Instagram className="w-6 h-6" />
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
  )
}