'use client'

import { useState, useEffect } from 'react'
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
import { db, type Candidate } from '@/lib/in-memory-db'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default function CandidateDetailsPage() {
  const { toast } = useToast()
  const [candidateName, setCandidateName] = useState('')
  const [candidateEmail, setCandidateEmail] = useState('')
  const [candidates, setCandidates] = useState<Candidate[]>([])

  useEffect(() => {
    setCandidates(db.getCandidates())
  }, [])

  const handleAddCandidate = () => {
    if (!candidateName || !candidateEmail) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter both name and email for the candidate.',
      })
      return
    }

    const newCandidate = {
      id: `cand_${Date.now()}`,
      name: candidateName,
      email: candidateEmail,
    }

    db.addCandidate(newCandidate)
    setCandidates(db.getCandidates()) // Refresh the list

    toast({
      title: 'Candidate Added',
      description: `${candidateName} has been added to the candidate list.`,
    })

    // Clear form
    setCandidateName('')
    setCandidateEmail('')
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Enter Candidate Details</CardTitle>
          <CardDescription>
            Add and manage candidates for the elections.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="candidate-name">Candidate Name</Label>
              <Input
                id="candidate-name"
                placeholder="Enter candidate's full name"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="candidate-email">Email ID</Label>
              <Input
                id="candidate-email"
                type="email"
                placeholder="candidate@example.com"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
              />
            </div>
            <Button onClick={handleAddCandidate}>Add New Candidate</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Candidate List</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidates.length > 0 ? (
                candidates.map((candidate) => (
                  <TableRow key={candidate.id}>
                    <TableCell className="font-medium">
                      {candidate.name}
                    </TableCell>
                    <TableCell>{candidate.email}</TableCell>
                    <TableCell>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          if (!confirm(`Remove candidate "${candidate.name}"?`)) return
                          try {
                            const removed = db.removeCandidate(candidate.id)
                            if (removed) {
                              setCandidates(db.getCandidates())
                              toast({ title: 'Candidate removed' })
                            } else {
                              toast({ variant: 'destructive', title: 'Error', description: 'Failed to remove candidate' })
                            }
                          } catch (err) {
                            console.error('Failed to remove candidate', err)
                            toast({ variant: 'destructive', title: 'Error', description: 'Failed to remove candidate' })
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
                  <TableCell colSpan={3} className="text-center">
                    No candidates added yet.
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
