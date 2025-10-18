"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, Calendar } from "lucide-react"

interface MonthSelectorProps {
  selectedMonth: string
  onMonthChange: (month: string) => void
}

const months = [
  { value: "2024-12", label: "December 2024" },
  { value: "2024-11", label: "November 2024" },
  { value: "2024-10", label: "October 2024" },
  { value: "2024-09", label: "September 2024" },
  { value: "2024-08", label: "August 2024" },
  { value: "2024-07", label: "July 2024" },
]

export function MonthSelector({ selectedMonth, onMonthChange }: MonthSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const currentMonth = months.find(m => m.value === selectedMonth)

  return (
    <div className="relative">
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 h-10 px-3 bg-white border border-gray-200 hover:border-gray-300 transition-colors"
      >
        <Calendar className="w-4 h-4 text-gray-500" />
        <span className="font-medium text-gray-900">{currentMonth?.label}</span>
        <ChevronDown className="w-4 h-4 text-gray-500" />
      </Button>

      {isOpen && (
        <div className="absolute top-12 right-0 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-2">
            {months.map((month) => (
              <button
                key={month.value}
                onClick={() => {
                  onMonthChange(month.value)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-3 py-2 rounded-md hover:bg-gray-50 transition-colors ${
                  selectedMonth === month.value ? "bg-blue-50 text-blue-700 font-medium" : "text-gray-700"
                }`}
              >
                {month.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}