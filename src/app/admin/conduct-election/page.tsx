'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { db, type Candidate, type Election } from '@/lib/in-memory-db'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default function ConductElectionPage() {
  const { toast } = useToast()
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([])

  useEffect(() => {
    setAllCandidates(db.getCandidates())
  }, [])

  const [electionName, setElectionName] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([])
  const [elections, setElections] = useState<Election[]>([])

  useEffect(() => {
    setElections(db.getElections())
  }, [])

  const handleSelectCandidate = (candidateId: string) => {
    setSelectedCandidates((prev) =>
      prev.includes(candidateId)
        ? prev.filter((id) => id !== candidateId)
        : [...prev, candidateId]
    )
  }

  const handleConductElection = () => {
    console.log('Starting election creation with:', {
      electionName,
      startTime,
      endTime,
      selectedCandidates
    })

    if (
      !electionName ||
      !startTime ||
      !endTime ||
      selectedCandidates.length === 0
    ) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          'Please fill out all fields and select at least one candidate.',
      })
      return
    }

    try {
      const newElection = {
        id: `elec_${Date.now()}`,
        name: electionName,
        startTime,
        endTime,
        candidates: selectedCandidates,
      }

      console.log('Adding new election:', newElection)
      db.addElection(newElection)
      
        const updatedElections = db.getElections()
        console.log('Updated elections list:', updatedElections)
        setElections(updatedElections) // Refresh the list of elections

      toast({
        title: 'Election Created',
        description: `The "${electionName}" election has been scheduled.`,
      })
  
      // Clear form
      setElectionName('')
      setStartTime('')
      setEndTime('')
      setSelectedCandidates([])
    } catch (error) {
      console.error('Error creating election:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create election. Please try again.',
      })
    }

    toast({
      title: 'Election Created',
      description: `The "${electionName}" election has been scheduled.`,
    })

    // Clear form
    setElectionName('')
    setStartTime('')
    setEndTime('')
    setSelectedCandidates([])
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Conduct an Election</CardTitle>
          <CardDescription>
            Configure and start a new election.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="election-name">Election Name</Label>
            <Input
              id="election-name"
              placeholder="e.g., Presidential Election 2024"
              value={electionName}
              onChange={(e) => setElectionName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="start-time">Start Time</Label>
              <Input
                id="start-time"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-time">End Time</Label>
              <Input
                id="end-time"
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Label>Select Candidates</Label>
            {allCandidates.length > 0 ? (
              <Card className="p-4">
                <div className="space-y-3">
                  {allCandidates.map((candidate) => (
                    <div key={candidate.id} className="flex items-center gap-3">
                      <Checkbox
                        id={`candidate-${candidate.id}`}
                        checked={selectedCandidates.includes(candidate.id)}
                        onCheckedChange={() =>
                          handleSelectCandidate(candidate.id)
                        }
                      />
                      <Label
                        htmlFor={`candidate-${candidate.id}`}
                        className="font-normal"
                      >
                        {candidate.name} ({candidate.email})
                      </Label>
                    </div>
                  ))}
                </div>
              </Card>
            ) : (
              <p className="text-sm text-muted-foreground">
                No candidates found. Please add candidates in the "Candidate
                Details" page first.
              </p>
            )}
          </div>

          <Button
            onClick={handleConductElection}
            disabled={allCandidates.length === 0}
          >
            Conduct Election
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scheduled Elections</CardTitle>
          <CardDescription>
            A list of all elections that have been scheduled.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Election Name</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>End Time</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {elections.length > 0 ? (
                elections.map((election) => (
                  <TableRow key={election.id}>
                    <TableCell className="font-medium">
                      {election.name}
                    </TableCell>
                    <TableCell>
                      {new Date(election.startTime).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {new Date(election.endTime).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          if (!confirm(`Remove election "${election.name}"?`)) return
                          try {
                            const removed = db.removeElection(election.id)
                            if (removed) {
                              setElections(db.getElections())
                              toast({ title: 'Election removed' })
                            } else {
                              toast({ variant: 'destructive', title: 'Error', description: 'Failed to remove election' })
                            }
                          } catch (err) {
                            console.error('Failed to remove election', err)
                            toast({ variant: 'destructive', title: 'Error', description: 'Failed to remove election' })
                          }
                        }}
                      >
                        Remove
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No elections scheduled yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
