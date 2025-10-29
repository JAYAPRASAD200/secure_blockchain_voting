'use client'

import { type PropsWithChildren } from 'react'
import type { MenuItemProps } from './menu-item'

export type MenuItem = Omit<MenuItemProps, 'active'>

export const adminMenuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    href: '/admin/dashboard',
    iconName: 'Home'
  },
  {
    title: 'Candidates',
    href: '/admin/candidate-details',
    iconName: 'Users'
  },
  {
    title: 'Conduct Election',
    href: '/admin/conduct-election',
    iconName: 'Vote'
  },
  {
    title: 'Results',
    href: '/admin/voting-results',
    iconName: 'BarChart2'
  }
]

export const voterMenuItems: MenuItem[] = [
  {
    title: 'Dashboard',
    href: '/voter/dashboard',
    iconName: 'Home'
  },
  {
    title: 'Current Election',
    href: '/voter/current-election',
    iconName: 'Vote'
  },
  {
    title: 'Cast Vote',
    href: '/voter/vote',
    iconName: 'BarChart2'
  }
]

export function SidebarMenu({ children }: PropsWithChildren) {
  return <nav className="space-y-0.5 p-4">{children}</nav>
}