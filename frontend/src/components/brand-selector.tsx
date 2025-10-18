"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, Plus, Building2, Loader2 } from "lucide-react"
import { useUserBrands } from "@/hooks/use-user-brands"
import { useRouter } from "next/navigation"

interface Brand {
  id: string
  name: string
  industry: string
  color: string
}

// Generate consistent colors for brands
const getBrandColor = (brandName: string): string => {
  const colors = [
    "bg-blue-100", "bg-green-100", "bg-purple-100", "bg-red-100", 
    "bg-yellow-100", "bg-indigo-100", "bg-pink-100", "bg-gray-100"
  ]
  const index = brandName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
  return colors[index]
}

// Get industry based on brand name (simple heuristic)
const getBrandIndustry = (brandName: string): string => {
  const industries: Record<string, string> = {
    'Apple': 'Technology',
    'Tesla': 'Automotive', 
    'Nike': 'Sports',
    'Starbucks': 'Food & Beverage',
    'Microsoft': 'Technology',
    'Google': 'Technology',
    'Amazon': 'E-commerce',
    'Facebook': 'Social Media',
    'Netflix': 'Entertainment'
  }
  return industries[brandName] || 'Business'
}

interface BrandSelectorProps {
  selectedBrand: Brand
  onBrandChange: (brand: Brand) => void
}

export function BrandSelector({ selectedBrand, onBrandChange }: BrandSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const { brands, loading, error } = useUserBrands()

  // Convert brand names to Brand objects
  const availableBrands: Brand[] = brands.map((brandName, index) => ({
    id: (index + 1).toString(),
    name: brandName,
    industry: getBrandIndustry(brandName),
    color: getBrandColor(brandName)
  }))

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 h-12 px-4 bg-white border-2 border-gray-200 hover:border-gray-300 transition-colors"
        disabled={loading}
      >
        <div className={`w-8 h-8 ${selectedBrand.color} rounded-lg flex items-center justify-center`}>
          <Building2 className="w-4 h-4 text-gray-600" />
        </div>
        <div className="flex flex-col items-start">
          <span className="font-semibold text-gray-900">{selectedBrand.name}</span>
          <span className="text-xs text-gray-500">{selectedBrand.industry}</span>
        </div>
        {loading ? (
          <Loader2 className="w-4 h-4 text-gray-500 animate-spin" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </Button>

      {isOpen && (
        <div className="absolute top-14 left-0 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-2">Select Brand</h3>
            
            {loading && (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                <span className="ml-2 text-sm text-gray-500">Loading brands...</span>
              </div>
            )}
            
            {error && (
              <div className="text-sm text-red-600 py-2">
                Error loading brands: {error}
              </div>
            )}
            
            {!loading && !error && availableBrands.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                <Building2 className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No brands configured yet</p>
                <p className="text-xs">Add your first brand to get started</p>
              </div>
            )}
            
            {!loading && !error && availableBrands.length > 0 && (
              <div className="space-y-2">
                {availableBrands.map((brand) => (
                  <button
                    key={brand.id}
                    onClick={() => {
                      onBrandChange(brand)
                      setIsOpen(false)
                    }}
                    className={`w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors ${
                      selectedBrand.name === brand.name ? "bg-blue-50 border border-blue-200" : ""
                    }`}
                  >
                    <div className={`w-8 h-8 ${brand.color} rounded-lg flex items-center justify-center`}>
                      <Building2 className="w-4 h-4 text-gray-600" />
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="font-medium text-gray-900">{brand.name}</span>
                      <span className="text-xs text-gray-500">{brand.industry}</span>
                    </div>
                    {selectedBrand.name === brand.name && (
                      <Badge className="ml-auto bg-blue-100 text-blue-700">Current</Badge>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="p-3">
            <Button 
              variant="outline" 
              className="w-full justify-start" 
              size="sm"
              onClick={() => {
                setIsOpen(false)
                router.push('/analyze')
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Brand
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}