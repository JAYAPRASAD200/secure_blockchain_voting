'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface VoteResult {
  candidateName: string
  party?: string
  voteCount: number
  percentage: number
}

interface ResultsTableProps {
  results: VoteResult[]
  totalVotes: number
}

export function ResultsTable({ results, totalVotes }: ResultsTableProps) {
  const chartData = results.map(result => ({
    name: result.candidateName,
    votes: result.voteCount,
    percentage: result.percentage,
  }))

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Vote Distribution</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="votes" fill="var(--primary)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Results</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Candidate</TableHead>
                <TableHead>Party</TableHead>
                <TableHead className="text-right">Votes</TableHead>
                <TableHead className="text-right">Percentage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result) => (
                <TableRow key={result.candidateName}>
                  <TableCell className="font-medium">
                    {result.candidateName}
                  </TableCell>
                  <TableCell>{result.party || '-'}</TableCell>
                  <TableCell className="text-right">{result.voteCount}</TableCell>
                  <TableCell className="text-right">
                    {result.percentage.toFixed(2)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 text-sm text-muted-foreground">
            Total Votes Cast: {totalVotes}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}