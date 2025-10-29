'use client'

import { useEffect, useState } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { db, type Election } from '@/lib/in-memory-db'

// Helper function to determine if an election is active
function isElectionActive(election: Election): boolean {
  const now = new Date()
  const startTime = new Date(election.startTime)
  const endTime = new Date(election.endTime)
  return now >= startTime && now <= endTime
}

// Helper function to get the election status text
function getElectionStatus(election: Election): string {
  const now = new Date()
  const startTime = new Date(election.startTime)
  const endTime = new Date(election.endTime)

  if (now < startTime) {
    return 'Upcoming'
  } else if (now > endTime) {
    return 'Ended'
  } else {
    return 'Active'
  }
}

export default function VoterDashboardPage() {
  // Use state to allow refreshing of elections
  const [elections, setElections] = useState<Election[]>(() => [])

  // Function to fetch and update elections
  const fetchElections = () => {
    const currentElections = db.getElections()
    console.log('Fetched elections in voter dashboard:', currentElections)
    setElections(currentElections)
  }

  // Add useEffect to refresh elections periodically
  useEffect(() => {
    console.log('VoterDashboard mounted')
    // Initial fetch
    fetchElections()

    // Set up periodic refresh
    const interval = setInterval(fetchElections, 5000) // Refresh every 5 seconds

    // Cleanup on unmount
    return () => {
      console.log('VoterDashboard unmounted')
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Your Dashboard</h2>
          <p className="text-muted-foreground">
            View and participate in active elections
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Elections</CardTitle>
            <CardDescription>
              Current and upcoming elections you can participate in
            </CardDescription>
          </CardHeader>
          <CardContent>
            {elections.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center rounded-md border border-dashed">
                <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
                  <h3 className="mt-4 text-lg font-semibold">No active elections</h3>
                  <p className="mb-4 mt-2 text-sm text-muted-foreground">
                    There are no elections currently available for voting.
                    Check back later or contact your administrator.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {elections.map((election) => (
                  <Card key={election.id}>
                    <CardHeader className="space-y-0 pb-2">
                      <CardTitle className="text-lg">{election.name}</CardTitle>
                      <CardDescription>
                        Starts: {new Date(election.startTime).toLocaleString()}
                        <br />
                        Ends: {new Date(election.endTime).toLocaleString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="mb-4">
                        <p className="text-sm text-muted-foreground">
                          Status: {getElectionStatus(election)}
                        </p>
                      </div>
                      <div className="mt-2 flex gap-2">
                        <Link href={`/voter/vote?electionId=${election.id}`}>
                          <Button 
                            disabled={!isElectionActive(election)}
                          >
                            Cast Vote
                          </Button>
                        </Link>
                        <Link href={`/voter/current-election?electionId=${election.id}`}>
                          <Button variant="outline">View Details</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Voting history removed per request */}
      </div>
    </div>
  )
}
