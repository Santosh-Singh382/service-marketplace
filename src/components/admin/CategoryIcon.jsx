// CategoryIcon — renders a Lucide icon from a stored category icon name.
// Falls back to a generic tag icon when the name is unknown.

import {
  Sparkles,
  Zap,
  Wrench,
  Hammer,
  Fan,
  Brush,
  PaintRoller,
  GraduationCap,
  Settings,
  Camera,
  Home,
  Car,
  Baby,
  Flower2,
  Dumbbell,
  Scissors,
  Pizza,
  Truck,
  PawPrint,
  TreeDeciduous,
  Tags,
} from 'lucide-react'

const ICONS = {
  Sparkles,
  Zap,
  Wrench,
  Hammer,
  Fan,
  Brush,
  PaintRoller,
  GraduationCap,
  Settings,
  Camera,
  Home,
  Car,
  Baby,
  Flower2,
  Dumbbell,
  Scissors,
  Pizza,
  Truck,
  PawPrint,
  TreeDeciduous,
  Tags,
}

/**
 * @param {{ name?: string, className?: string }} props
 */
const CategoryIcon = ({ name, className = 'h-5 w-5' }) => {
  const Icon = ICONS[name] ?? Tags
  return <Icon className={className} />
}

export default CategoryIcon
