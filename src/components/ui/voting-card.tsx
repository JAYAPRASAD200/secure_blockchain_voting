'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { CalendarIcon, Clock, Users } from 'lucide-react'

interface VotingCardProps {
  title: string
  description?: string
  startTime: Date
  endTime: Date
  totalVoters?: number
  status: 'upcoming' | 'active' | 'ended'
  onVote?: () => void
  onViewDetails?: () => void
  className?: string
}

export function VotingCard({
  title,
  description,
  startTime,
  endTime,
  totalVoters,
  status,
  onVote,
  onViewDetails,
  className,
}: VotingCardProps) {
  const getStatusColor = (status: VotingCardProps['status']) => {
    switch (status) {
      case 'upcoming':
        return 'text-yellow-500 bg-yellow-500/10'
      case 'active':
        return 'text-green-500 bg-green-500/10'
      case 'ended':
        return 'text-gray-500 bg-gray-500/10'
    }
  }

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="line-clamp-1">{title}</CardTitle>
          <span
            className={cn(
              'rounded-full px-2 py-1 text-xs font-medium capitalize',
              getStatusColor(status)
            )}
          >
            {status}
          </span>
        </div>
        {description && (
          <CardDescription className="line-clamp-2">
            {description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center text-sm text-muted-foreground">
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span>
              {startTime.toLocaleDateString()} - {endTime.toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center text-sm text-muted-foreground">
            <Clock className="mr-2 h-4 w-4" />
            <span>
              {startTime.toLocaleTimeString()} - {endTime.toLocaleTimeString()}
            </span>
          </div>
          {totalVoters !== undefined && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Users className="mr-2 h-4 w-4" />
              <span>{totalVoters} registered voters</span>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        {status === 'active' && onVote && (
          <Button onClick={onVote} className="flex-1">
            Cast Vote
          </Button>
        )}
        {onViewDetails && (
          <Button
            variant={status === 'active' ? 'outline' : 'default'}
            onClick={onViewDetails}
            className="flex-1"
          >
            View Details
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}