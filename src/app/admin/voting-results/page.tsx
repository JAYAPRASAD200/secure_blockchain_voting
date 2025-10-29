'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  db,
  type Election,
  type Candidate,
  type Vote,
  type User,
} from '@/lib/in-memory-db'
import { Download, Trophy } from 'lucide-react'
import { ethers } from 'ethers'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import AuthService from '@/lib/auth'
import { EthereumVotingService } from '@/lib/services/EthereumVotingService'
import type { LocalVote } from '@/lib/services/EthereumVotingService'

type ElectionResult = {
  candidate: Candidate
  voteCount: number
}

export default function VotingResultsPage() {
  const { toast } = useToast()
  const [selectedElectionId, setSelectedElectionId] = useState<string | null>(
    null
  )

  const [elections, setElections] = useState<Election[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [votes, setVotes] = useState<Vote[]>([])
  const [voters, setVoters] = useState<User[]>([])

  useEffect(() => {
    setElections(db.getElections())
    setCandidates(db.getCandidates())
    setVoters(db.getVoters())

    // Fetch votes from server API (shared across clients in dev)
    fetch('/api/votes')
      .then((res) => res.json())
      .then((serverVotes) => setVotes(serverVotes || []))
      .catch((err) => {
        console.warn('Failed to fetch votes from API, falling back to local db', err)
        setVotes(db.getVotes())
      })
  }, [])

  const selectedElection = useMemo(() => {
    if (!selectedElectionId) return null
    return elections.find((e) => e.id === selectedElectionId) || null
  }, [selectedElectionId, elections])

  const electionResults = useMemo((): ElectionResult[] => {
    if (!selectedElection) return []

    const electionVotes = votes.filter(
      (v) => v.electionId === selectedElection.id
    )
    const voteCounts = new Map<string, number>()

    electionVotes.forEach((vote) => {
      voteCounts.set(
        vote.candidateId,
        (voteCounts.get(vote.candidateId) || 0) + 1
      )
    })

    return selectedElection.candidates
      .map((candidateId) => {
        const candidate = candidates.find((c) => c.id === candidateId)
        if (!candidate) return null
        return {
          candidate,
          voteCount: voteCounts.get(candidateId) || 0,
        }
      })
      .filter((r): r is ElectionResult => r !== null)
      .sort((a, b) => b.voteCount - a.voteCount) // Sort by vote count desc
  }, [selectedElection, votes, candidates])

  const totalVotes = useMemo(
    () => electionResults.reduce((sum, result) => sum + result.voteCount, 0),
    [electionResults]
  )

  const winner = useMemo(() => {
    if (!selectedElection || new Date() < new Date(selectedElection.endTime)) {
      return null // Election not ended yet
    }
    if (electionResults.length === 0) return null

    const maxVotes = electionResults[0].voteCount
    if (maxVotes === 0) return null // No votes cast

    const winners = electionResults.filter(
      (result) => result.voteCount === maxVotes
    )

    // Handle a tie
    if (winners.length > 1) {
      return { name: 'Tie', isTie: true, winners: winners }
    }

    return { name: winners[0].candidate.name, isTie: false, winners: winners }
  }, [selectedElection, electionResults])

  const generateCsvContent = () => {
    if (!selectedElection) return ''

    const headers = ['voterId', 'voterEmail', 'votedForCandidate']
    const electionVotes = votes.filter(
      (v) => v.electionId === selectedElection.id
    )

    const rows = electionVotes.map((vote) => {
      const voter = voters.find((v) => v.voterId === vote.voterId)
      const candidate = candidates.find((c) => c.id === vote.candidateId)
      return [
        vote.voterId,
        voter?.email || 'N/A',
        candidate?.name || 'Unknown',
      ].join(',')
    })

    return [headers.join(','), ...rows].join('\n')
  }



  return (
    <>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Voting Results</CardTitle>
            <CardDescription>
              View the results of ongoing and completed elections.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="election-select">Select an Election</Label>
              <Select
                onValueChange={setSelectedElectionId}
                value={selectedElectionId || ''}
              >
                <SelectTrigger id="election-select">
                  <SelectValue placeholder="Choose an election to see results..." />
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
          </CardContent>
        </Card>

        {selectedElection && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Results for "{selectedElection.name}"</CardTitle>
                  <CardDescription className="mt-1">
                    {totalVotes} vote(s) cast so far.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {winner ? (
                    <Badge variant="destructive">Completed</Badge>
                  ) : (
                    <Badge variant="secondary">In Progress</Badge>
                  )}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={async () => {
                      try {
                        const auth = AuthService.getInstance()
                        const user = auth.getCurrentUser()
                        if (!user || user.role !== 'admin') {
                          toast({ variant: 'destructive', title: 'Not authorized', description: 'You must be logged in as an admin to download results.' })
                          return
                        }

                        // If an Ethereum contract is configured, use on-chain votes
                        if (process.env.NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS) {
                          if (!selectedElection?.id) {
                            toast({ variant: 'destructive', title: 'No election', description: 'Select an election first.' })
                            return
                          }

                          const svc = EthereumVotingService.getInstance()
                          // Compute the on-chain electionId (bytes32) to match how the contract creates IDs
                          const startTs = Math.floor(new Date(selectedElection.startTime).getTime() / 1000)
                          const endTs = Math.floor(new Date(selectedElection.endTime).getTime() / 1000)
                          const onchainElectionId = ethers.utils.solidityKeccak256(['string', 'uint256', 'uint256'], [selectedElection.name, startTs, endTs])

                          const onchainVotes = (await svc.getElectionVotes(onchainElectionId)) as LocalVote[]
                          const results = await svc.getElectionResults(onchainElectionId)

                          // If no on-chain votes were found, fall back to local DB CSV
                          if (!onchainVotes || onchainVotes.length === 0) {
                            console.warn('No on-chain votes found for', onchainElectionId)
                            // Fallback: existing local DB CSV
                            const csvContent = generateCsvContent()
                            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                            const url = URL.createObjectURL(blob)
                            const link = document.createElement('a')
                            link.setAttribute('href', url)
                            link.setAttribute('download', `election_results_${selectedElection?.name.replace(/ /g, '_')}.csv`)
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)

                            toast({ title: 'Download Started', description: 'No on-chain votes found; downloaded local results.' })
                            return
                          }

                          // Produce a CSV with voter email and candidate they voted for.
                          // We try to map on-chain voter addresses to a known voter email in the in-memory DB.
                          const headers = ['voterEmail', 'votedForCandidate']
                          const rows = onchainVotes.map((v) => {
                            const idx = results.candidates.findIndex((c: string) => c === v.candidateId)
                            const cName = idx >= 0 ? results.names[idx] : 'Unknown'

                            // Try to find the voter's email in the local voters list
                            const localVoter = voters.find((lv) => lv.voterId === v.voterId || lv.email === v.voterId)
                            const voterEmail = localVoter?.email || v.voterId // fallback to address if no email known

                            return [voterEmail, cName].join(',')
                          })

                          const csvContent = [headers.join(','), ...rows].join('\n')
                          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                          const url = URL.createObjectURL(blob)
                          const link = document.createElement('a')
                          link.setAttribute('href', url)
                          link.setAttribute('download', `election_results_${selectedElection?.name.replace(/ /g, '_')}.csv`)
                          document.body.appendChild(link)
                          link.click()
                          document.body.removeChild(link)

                          toast({ title: 'Download Started', description: 'The election results are being downloaded (on-chain).' })
                          return
                        }

                        // Fallback: existing local DB CSV
                        const csvContent = generateCsvContent()
                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                        const url = URL.createObjectURL(blob)
                        const link = document.createElement('a')
                        link.setAttribute('href', url)
                        link.setAttribute('download', `election_results_${selectedElection?.name.replace(/ /g, '_')}.csv`)
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)

                        toast({ title: 'Download Started', description: 'The election results are being downloaded.' })
                      } catch (err) {
                        console.error('Download error', err)
                        toast({ variant: 'destructive', title: 'Error', description: 'Failed to download results.' })
                      }
                    }}
                  >
                    <Download className="h-4 w-4" />
                    <span className="sr-only">Download Results</span>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead className="w-[150px] text-right">
                      Votes
                    </TableHead>
                    <TableHead className="w-[100px] text-right">
                      Share
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {electionResults.length > 0 ? (
                    electionResults.map((result) => (
                      <TableRow key={result.candidate.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {result.candidate.name}
                            {winner &&
                              winner.winners.some(
                                (w) => w.candidate.id === result.candidate.id
                              ) && (
                                <Trophy className="h-5 w-5 text-yellow-500" />
                              )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {result.voteCount}
                        </TableCell>
                        <TableCell className="space-y-2 text-right">
                          <Progress
                            value={
                              totalVotes > 0
                                ? (result.voteCount / totalVotes) * 100
                                : 0
                            }
                          />
                          <span className="text-xs text-muted-foreground">
                            {totalVotes > 0
                              ? ((result.voteCount / totalVotes) * 100).toFixed(
                                  1
                                )
                              : '0.0'}
                            %
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center">
                        No votes have been cast yet for this election.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {winner && (
                <div className="mt-6 flex flex-col items-center justify-center rounded-lg border-2 border-dashed bg-card p-6 text-center">
                  <Trophy className="h-12 w-12 text-yellow-500" />
                  <h3 className="mt-4 text-2xl font-bold">Election Over</h3>
                  {winner.isTie ? (
                    <p className="mt-2 text-lg text-muted-foreground">
                      It's a tie between{' '}
                      {winner.winners
                        .map((w) => w.candidate.name)
                        .join(' and ')}
                      !
                    </p>
                  ) : (
                    <p className="mt-2 text-lg text-muted-foreground">
                      The winner is{' '}
                      <span className="font-bold text-foreground">
                        {winner.name}
                      </span>
                      !
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

    </>
  )
}
