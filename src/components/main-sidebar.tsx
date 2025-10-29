'use client'

import { type PropsWithChildren } from 'react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Home, Users, Vote, BarChart2, LogOut } from 'lucide-react'

interface MainSidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  items: {
    href: string
    title: string
    icon?: React.ReactNode
  }[]
}

export function MainSidebar({ className, items, ...props }: MainSidebarProps) {
  const pathname = usePathname()
  const showNav = !!pathname && (pathname.startsWith('/admin/') || pathname.startsWith('/voter/'))
  const showLogout = !!pathname && (pathname.startsWith('/admin/') || pathname.startsWith('/voter/'))

  return (
    <div className={cn('flex h-full flex-col border-r bg-card', className)} {...props}>
      <div className="flex h-14 items-center border-b px-6">
        <span className="font-semibold">
          {pathname?.startsWith('/admin')
            ? 'Admin Portal'
            : pathname?.startsWith('/voter')
            ? 'Voter Portal'
            : ''}
        </span>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-4 py-4">
          <div className="px-3 py-2">
            <div className="space-y-1">
              {showNav && items.map((item) => (
                <Link key={item.href} href={item.href} passHref>
                  <Button
                    variant={pathname === item.href ? 'secondary' : 'ghost'}
                    className={cn(
                      'w-full justify-start',
                      pathname === item.href && 'bg-accent'
                    )}
                  >
                    {item.icon}
                    <span className="ml-2">{item.title}</span>
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
      
      {showLogout && (
        <div className="flex h-14 items-center border-t px-6">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={async () => {
              const auth = (await import('@/lib/auth')).default.getInstance()
              await auth.logout()
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      )}
    </div>
  )
}

const adminItems = [
  { href: '/admin/dashboard', title: 'Dashboard', icon: <Home className="h-4 w-4" /> },
  { href: '/admin/conduct-election', title: 'Conduct Election', icon: <Vote className="h-4 w-4" /> },
  { href: '/admin/candidate-details', title: 'Candidates', icon: <Users className="h-4 w-4" /> },
  { href: '/admin/voting-results', title: 'Results', icon: <BarChart2 className="h-4 w-4" /> },
]

const voterItems = [
  { href: '/voter/dashboard', title: 'Dashboard', icon: <Home className="h-4 w-4" /> },
  { href: '/voter/current-election', title: 'Current Election', icon: <Vote className="h-4 w-4" /> },
  { href: '/voter/vote', title: 'Cast Vote', icon: <BarChart2 className="h-4 w-4" /> },
]

export function MainSidebarProvider({ children }: PropsWithChildren) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')
  const navigationItems = isAdmin ? adminItems : voterItems

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 z-30 hidden h-screen w-64 shrink-0 lg:block">
        <MainSidebar items={navigationItems} />
      </aside>
      <div className="flex w-full flex-1 flex-col">
        <div className="container mx-auto py-6">
          {children}
        </div>
      </div>
    </div>
  )
}