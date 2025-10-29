'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import AuthService from '@/lib/auth'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { db, type Candidate, type Election } from '@/lib/in-memory-db'
import { BlockchainVotingAdapter } from '@/lib/services/BlockchainVotingAdapter'
import { CheckCircle2 } from 'lucide-react'

export default function VotePage() {
  const { toast } = useToast()
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(null)
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null)
  const [voteCount, setVoteCount] = useState(0)
  const [isVoting, setIsVoting] = useState(false)

  const [elections, setElections] = useState<Election[]>(() => [])
  const [candidates, setCandidates] = useState(() => [] as Candidate[])

  useEffect(() => {
    setElections(db.getElections())
    setCandidates(db.getCandidates())
  }, [])

  const selectedElection = useMemo(() => {
    if (!selectedElectionId) return null
    return elections.find((e) => e.id === selectedElectionId) || null
  }, [selectedElectionId, elections])

  const electionCandidates = useMemo(() => {
    if (!selectedElection) return []
    return selectedElection.candidates
      .map((candidateId) => candidates.find((c) => c.id === candidateId))
      .filter((c): c is Candidate => !!c)
  }, [selectedElection, candidates])

  const hasVoted = useMemo(() => {
    const auth = AuthService.getInstance()
    const user = auth.getCurrentUser()
    if (!user || !selectedElectionId) return false
    return db.hasVoterVoted(user.id, selectedElectionId)
  }, [selectedElectionId, voteCount])

  const handleVote = async () => {
    if (isVoting) return
    
    try {
      console.debug('[VotePage] handleVote start', { selectedElectionId, selectedCandidateId, isVoting })
      setIsVoting(true)
      const auth = AuthService.getInstance()
      const user = auth.getCurrentUser()

      if (!user || user.role !== 'voter') {
        console.warn('[VotePage] user not authenticated as voter', { user })
        toast({
          variant: 'destructive',
          title: 'Authentication Error',
          description: 'Please log in as a voter to cast your vote',
        })
        return
      }

      if (!selectedElection) {
        toast({
          variant: 'destructive',
          title: 'Missing Selection',
          description: 'Please select an election to vote in',
        })
        return
      }

      if (!selectedCandidateId) {
        toast({
          variant: 'destructive',
          title: 'Missing Selection',
          description: 'Please select a candidate to vote for',
        })
        return
      }

      const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId)
      if (!selectedCandidate) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Selected candidate not found',
        })
        return
      }

  const blockchainVoting = BlockchainVotingAdapter.getInstance()
  console.debug('[VotePage] initializing election on adapter', { electionId: selectedElection.id })
  await blockchainVoting.initializeElection(selectedElection)
  console.debug('[VotePage] casting vote via adapter', { voterId: user.id, electionId: selectedElection.id, candidateId: selectedCandidateId })
  await blockchainVoting.castVote(user.id, selectedElection.id, selectedCandidateId)

      toast({
        title: 'Vote Cast Successfully!',
        description: `Your vote for ${selectedCandidate.name} in the "${selectedElection.name}" election has been recorded.`,
      })

      // Persist vote to server-side storage so admins (other clients) can see it
      try {
        console.debug('[VotePage] persisting vote to /api/votes')
        const resp = await fetch('/api/votes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            voterId: user.id,
            electionId: selectedElection.id,
            candidateId: selectedCandidateId,
            timestamp: Date.now(),
          }),
        })

        if (!resp.ok) {
          const text = await resp.text().catch(() => '')
          console.warn('[VotePage] /api/votes returned non-ok', resp.status, text)
          // If the server reports the voter already voted, surface that to the user
          if (resp.status === 409) {
            toast({
              variant: 'destructive',
              title: 'Already Voted',
              description: 'Our records show you have already voted in this election.',
            })
            // Ensure local UI reflects that the voter has voted
            db.addVote({ voterId: user.id, electionId: selectedElection.id, candidateId: selectedCandidateId })
          }
        } else {
          console.debug('[VotePage] /api/votes persisted vote successfully')
          // Update client-side in-memory DB so hasVoted() becomes true and
          // the UI prevents further voting in this session
          try {
            db.addVote({ voterId: user.id, electionId: selectedElection.id, candidateId: selectedCandidateId })
          } catch (e) {
            // addVote returns false when duplicate; ignore
          }
        }
      } catch (e) {
        console.warn('[VotePage] Failed to persist vote to server API', e)
      }

      setVoteCount((c) => c + 1)
      setSelectedCandidateId(null)
    } catch (err) {
      console.error('Error casting vote:', err)
      toast({
        variant: 'destructive',
        title: 'Error Casting Vote',
        description: err instanceof Error ? err.message : 'Failed to cast vote',
      })
    } finally {
      setIsVoting(false)
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Cast Your Vote</CardTitle>
          <CardDescription>
            Select an election and choose your candidate. Your vote is secure and
            anonymous.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="election-select">Select an Election</Label>
            <Select
              onValueChange={(value) => {
                setSelectedElectionId(value)
                setSelectedCandidateId(null)
              }}
              value={selectedElectionId || ''}
            >
              <SelectTrigger id="election-select">
                <SelectValue placeholder="Choose an election..." />
              </SelectTrigger>
              <SelectContent>
                {elections.length > 0 ? (
                  elections.map((election) => (
                    <SelectItem key={election.id} value={election.id}>
                      {election.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-elections" disabled>
                    No elections available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {selectedElection && (
            <div>
              {hasVoted ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-green-500 bg-green-50 p-8 text-center dark:bg-green-900/20">
                  <CheckCircle2 className="h-16 w-16 text-green-600 dark:text-green-500" />
                  <h3 className="mt-4 text-2xl font-bold text-foreground">
                    Vote Submitted!
                  </h3>
                  <p className="mt-2 text-muted-foreground">
                    You have already cast your vote for the "{selectedElection.name}" election.
                  </p>
                </div>
              ) : (
                <>
                  <Label className="text-lg font-semibold">Candidates for "{selectedElection.name}"</Label>
                  <Card className="mt-2 p-4">
                    {electionCandidates.length > 0 ? (
                      <RadioGroup value={selectedCandidateId || ''} onValueChange={setSelectedCandidateId} className="space-y-2">
                        {electionCandidates.map((candidate) => (
                          <div key={candidate.id} className="flex items-center space-x-2">
                            <RadioGroupItem value={candidate.id} id={candidate.id} />
                            <Label htmlFor={candidate.id} className="font-normal">{candidate.name}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    ) : (
                      <p className="text-sm text-muted-foreground">No candidates found for this election.</p>
                    )}
                  </Card>
                </>
              )}
            </div>
          )}
        </CardContent>
        {selectedElection && !hasVoted && (
          <CardFooter>
            <Button onClick={handleVote} disabled={!selectedCandidateId || isVoting}>
              {isVoting ? 'Casting Vote...' : 'Cast Your Vote'}
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
