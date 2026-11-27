import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Columns3,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Palette,
  Target,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; ready: boolean };

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, ready: true },
  { href: "/dashboard/pipeline", label: "Pipeline", icon: Columns3, ready: false },
  { href: "/dashboard/scripts", label: "Scripts", icon: FileText, ready: false },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays, ready: false },
  { href: "/dashboard/brands", label: "Brands", icon: Palette, ready: false },
  { href: "/dashboard/media", label: "Media", icon: ImageIcon, ready: false },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, ready: false },
  { href: "/dashboard/journal", label: "Journal", icon: BookOpen, ready: false },
  { href: "/dashboard/goals", label: "Goals", icon: Target, ready: false },
];