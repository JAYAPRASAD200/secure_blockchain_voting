import { MainSidebarProvider } from '@/components/main-sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MainSidebarProvider>{children}</MainSidebarProvider>
}
