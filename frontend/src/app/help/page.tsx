'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { 
  HelpCircle, 
  MessageCircle, 
  Book, 
  Mail, 
  Phone, 
  Search,
  Zap,
  BarChart3,
  Shield,
  CreditCard
} from 'lucide-react'

export default function HelpPage() {
  const faqs = [
    {
      question: "How does BrandSight monitor AI-generated content?",
      answer: "BrandSight uses advanced AI models to analyze responses from popular AI platforms like Claude, ChatGPT, and others. We track how your brand is mentioned, the context of mentions, and sentiment analysis to give you comprehensive insights."
    },
    {
      question: "What types of brand mentions are tracked?",
      answer: "We track direct brand mentions, product references, competitor comparisons, and contextual mentions where your brand appears in AI responses. Our system analyzes sentiment, accuracy, and relevance of each mention."
    },
    {
      question: "How often is the data updated?",
      answer: "Brand mention data is updated in real-time as new AI interactions occur. Our dashboard refreshes every few minutes to show the latest insights and trends."
    },
    {
      question: "Can I export my brand analysis reports?",
      answer: "Yes! You can export detailed PDF reports with all your brand analysis data, including trends, sentiment analysis, and recommendations. Reports can be generated monthly or on-demand."
    },
    {
      question: "How accurate is the sentiment analysis?",
      answer: "Our sentiment analysis uses state-of-the-art NLP models with over 90% accuracy. We continuously improve our models based on feedback and new data patterns."
    },
    {
      question: "What should I do if I find inaccurate information about my brand?",
      answer: "If you discover inaccurate brand information in AI responses, you can flag it through our platform. We provide guidance on how to address misinformation and improve your brand's AI presence."
    }
  ]

  const quickLinks = [
    { title: "Getting Started Guide", icon: Book, description: "Learn the basics of brand monitoring" },
    { title: "API Documentation", icon: Zap, description: "Integrate BrandSight with your tools" },
    { title: "Analytics Guide", icon: BarChart3, description: "Understanding your brand metrics" },
    { title: "Privacy & Security", icon: Shield, description: "How we protect your data" },
    { title: "Billing & Plans", icon: CreditCard, description: "Subscription and payment info" }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Help & Support</h1>
          <p className="text-gray-600">Find answers to common questions or get in touch with our team</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search Help Articles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input 
                    placeholder="Search for help articles, guides, or FAQs..." 
                    className="pl-10"
                  />
                </div>
              </CardContent>
            </Card>

            {/* FAQ */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Frequently Asked Questions
                </CardTitle>
                <CardDescription>
                  Quick answers to the most common questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-left">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-600">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            {/* Contact Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Contact Support
                </CardTitle>
                <CardDescription>
                  Can't find what you're looking for? Send us a message
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Your name" />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="your@email.com" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" placeholder="What can we help you with?" />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea 
                    id="message" 
                    placeholder="Describe your question or issue in detail..."
                    rows={4}
                  />
                </div>
                <Button className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Links */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Links</CardTitle>
                <CardDescription>
                  Popular help topics and guides
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {quickLinks.map((link, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <link.icon className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-sm">{link.title}</h4>
                      <p className="text-xs text-gray-500">{link.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle>Get in Touch</CardTitle>
                <CardDescription>
                  Other ways to reach our support team
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Email Support</p>
                    <p className="text-sm text-gray-500">support@brandsight.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Live Chat</p>
                    <p className="text-sm text-gray-500">Available 9 AM - 6 PM EST</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-sm">Phone Support</p>
                    <p className="text-sm text-gray-500">Enterprise customers only</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm">All systems operational</span>
                </div>
                <Button variant="link" className="p-0 h-auto text-sm mt-2">
                  View status page →
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}