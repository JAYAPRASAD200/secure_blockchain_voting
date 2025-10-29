'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
          <p className="text-muted-foreground">
            Here&apos;s an overview of the election system
          </p>
        </div>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Use the actions below to manage elections, candidates and results.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Start a new election, configure candidates, or view existing results.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/admin/conduct-election">
                <Button>New Election</Button>
              </Link>
              <Link href="/admin/candidate-details">
                <Button variant="outline">Candidates</Button>
              </Link>
              <Link href="/admin/voting-results">
                <Button variant="ghost">Results</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
