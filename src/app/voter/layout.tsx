import { MainSidebarProvider } from '@/components/main-sidebar'

export default function VoterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MainSidebarProvider>{children}</MainSidebarProvider>
}
