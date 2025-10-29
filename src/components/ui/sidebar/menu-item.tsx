'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Users, Vote, BarChart2, type LucideIcon } from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  Home,
  Users,
  Vote,
  BarChart2
}

export type IconName = keyof typeof icons

export interface MenuItemProps {
  href: string
  title: string
  iconName: IconName
  active?: boolean
}

export function MenuItem({ href, title, iconName, active }: MenuItemProps) {
  const Icon = icons[iconName]
  return (
    <Link href={href} className="block">
      <Button
        variant={active ? "secondary" : "ghost"}
        className="w-full justify-start"
      >
        <Icon className="mr-2 h-4 w-4" />
        {title}
      </Button>
    </Link>
  )
}