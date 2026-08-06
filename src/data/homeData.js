// Static demo data for the home page sections.
// In a later phase these will be replaced by Firestore queries.

import {
  Brush,
  Hammer,
  Wrench,
  Car,
  Sparkles,
  Baby,
  Camera,
  HardHat,
  Laptop,
  Wrench as PlugIcon,
  Bath,
  ChefHat,
  Tv2,
} from 'lucide-react'

export const categories = [
  { name: 'Home Cleaning', icon: Brush, color: 'from-pink-500 to-rose-500' },
  { name: 'Plumbing', icon: Wrench, color: 'from-blue-500 to-cyan-500' },
  { name: 'Electrical', icon: PlugIcon, color: 'from-yellow-500 to-amber-500' },
  { name: 'Painting', icon: Hammer, color: 'from-purple-500 to-fuchsia-500' },
  { name: 'Carpentry', icon: HardHat, color: 'from-orange-500 to-red-500' },
  { name: 'Beauty', icon: Sparkles, color: 'from-pink-400 to-pink-600' },
  { name: 'Babysitting', icon: Baby, color: 'from-emerald-500 to-green-500' },
  { name: 'Auto Care', icon: Car, color: 'from-slate-500 to-slate-700' },
  { name: 'Photography', icon: Camera, color: 'from-indigo-500 to-blue-500' },
  { name: 'Tech Support', icon: Laptop, color: 'from-cyan-500 to-blue-500' },
  { name: 'Bathroom Reno', icon: Bath, color: 'from-teal-500 to-emerald-500' },
  { name: 'Catering', icon: ChefHat, color: 'from-amber-500 to-orange-500' },
]

export const popularServices = [
  {
    id: 1,
    title: 'Deep Home Cleaning',
    provider: 'Maria’s Cleaning Co.',
    rating: 4.9,
    reviews: 128,
    price: 89,
    badge: 'Top rated',
    accent: 'from-rose-500 to-pink-500',
  },
  {
    id: 2,
    title: 'Emergency Plumbing Fix',
    provider: 'BluePipe Pros',
    rating: 4.8,
    reviews: 96,
    price: 65,
    badge: 'Fast response',
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    id: 3,
    title: 'Interior Wall Painting',
    provider: 'ColorCraft Studio',
    rating: 4.7,
    reviews: 71,
    price: 220,
    badge: 'Best value',
    accent: 'from-purple-500 to-fuchsia-500',
  },
  {
    id: 4,
    title: 'Smart TV Mounting',
    provider: 'FixItRight',
    rating: 4.9,
    reviews: 54,
    price: 49,
    badge: 'Same day',
    accent: 'from-indigo-500 to-blue-500',
  },
]

export const whyChooseUs = [
  {
    title: 'Vetted professionals',
    description:
      'Every provider is background-checked, reviewed, and rated by customers like you.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Transparent pricing',
    description:
      'See upfront prices before you book — no surprise fees, no hidden charges.',
    icon: 'BadgeDollarSign',
  },
  {
    title: 'Real-time messaging',
    description:
      'Chat with your provider, share photos, and stay in sync from booking to completion.',
    icon: 'MessageCircle',
  },
  {
    title: 'Satisfaction guarantee',
    description:
      'Not happy? We’ll re-match you for free or refund your booking — your call.',
    icon: 'BadgeCheck',
  },
]

export const howItWorks = [
  {
    step: '01',
    title: 'Browse services',
    description:
      'Search a category or describe what you need. Our smart search finds the right pros nearby.',
  },
  {
    step: '02',
    title: 'Compare & book',
    description:
      'Read verified reviews, compare prices, and pick the provider that fits your schedule.',
  },
  {
    step: '03',
    title: 'Get it done',
    description:
      'Your provider shows up on time, completes the job, and you only pay when you’re happy.',
  },
]

export const testimonials = [
  {
    name: 'Sarah Johnson',
    role: 'Homeowner',
    quote:
      'Booking a cleaner took me 2 minutes. The pro was punctual, polite, and the apartment has never looked better!',
    avatar: 'SJ',
  },
  {
    name: 'David Chen',
    role: 'Small business owner',
    quote:
      'I’ve hired three different providers through ServiceHub. Every single experience has been excellent.',
    avatar: 'DC',
  },
  {
    name: 'Amira Hassan',
    role: 'Busy mom of two',
    quote:
      'From plumbing to photography, this marketplace has saved me so much time. Highly recommended.',
    avatar: 'AH',
  },
]
