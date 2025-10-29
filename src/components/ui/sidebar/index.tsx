'use client'

import { createContext, useContext, useState, type PropsWithChildren } from 'react'
import { usePathname } from 'next/navigation'
import { ScrollArea } from '@/components/ui/scroll-area'
import { LogOut, MenuIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MenuItem } from './menu-item'
import { SidebarMenu, adminMenuItems, voterMenuItems } from './menu'
import { useAuth } from '@/components/auth-provider'

interface SidebarContextType {
  isOpen: boolean
  toggle: () => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider')
  }
  return context
}

export function SidebarProvider({ children }: PropsWithChildren) {
  const [isOpen, setIsOpen] = useState(true)
  const pathname = usePathname()
  const { logout } = useAuth()
  const isAdmin = pathname?.startsWith('/admin')
  const items = isAdmin ? adminMenuItems : voterMenuItems
  const showNav = !!pathname && (pathname.startsWith('/admin/') || pathname.startsWith('/voter/'))
  const showLogout = !!pathname && (pathname.startsWith('/admin/') || pathname.startsWith('/voter/'))

  const toggle = () => {
    setIsOpen(!isOpen)
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }
  return (
    <SidebarContext.Provider value={{ isOpen, toggle }}>
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 z-30 flex w-64 flex-col border-r bg-background transition-transform lg:static ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="flex h-14 items-center justify-between border-b px-6">
            <span className="font-semibold">
              {isAdmin ? 'Admin Portal' : pathname?.startsWith('/voter') ? 'Voter Portal' : ''}
            </span>
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggle}>
              <MenuIcon className="h-4 w-4" />
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <SidebarMenu>
              {showNav && items.map((item) => (
                <MenuItem
                  key={item.href}
                  {...item}
                  active={pathname === item.href}
                />
              ))}
            </SidebarMenu>
          </ScrollArea>

          {showLogout && (
            <div className="border-t p-4">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </Button>
            </div>
          )}
        </aside>
        <main className="flex-1 overflow-hidden">
          <div className="container mx-auto p-6">
            {children}
          </div>
        </main>
      </div>
    </SidebarContext.Provider>
  )
}