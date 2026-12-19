import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Columns3,
  FileText,
  Globe,
  Images,
  Image as ImageIcon,
  LayoutDashboard,
  Palette,
  PenLine,
  Target,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; ready: boolean };

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, ready: true },
  { href: "/dashboard/pipeline", label: "Pipeline", icon: Columns3, ready: true },
  { href: "/dashboard/scripts", label: "Scripts", icon: FileText, ready: true },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays, ready: true },
  { href: "/dashboard/projects", label: "Projects", icon: Images, ready: true },
  { href: "/dashboard/reflections", label: "Reflections", icon: PenLine, ready: true },
  { href: "/dashboard/brands", label: "Brands", icon: Palette, ready: true },
  { href: "/dashboard/site", label: "Site", icon: Globe, ready: true },
  { href: "/dashboard/media", label: "Media", icon: ImageIcon, ready: false },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, ready: false },
  { href: "/dashboard/journal", label: "Journal", icon: BookOpen, ready: false },
  { href: "/dashboard/goals", label: "Goals", icon: Target, ready: true },
];
