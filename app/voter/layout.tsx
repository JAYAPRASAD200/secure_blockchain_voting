import { MainSidebarProvider } from '@/components/main-sidebar'

// Re-export the voter layout from src/app
export default function VoterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <MainSidebarProvider>{children}</MainSidebarProvider>
}