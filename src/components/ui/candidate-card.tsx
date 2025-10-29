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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface CandidateCardProps {
  name: string
  photo?: string
  party?: string
  position?: string
  bio?: string
  registrationId: string
  isSelected?: boolean
  onSelect?: () => void
  className?: string
}

export function CandidateCard({
  name,
  photo,
  party,
  position,
  bio,
  registrationId,
  isSelected,
  onSelect,
  className,
}: CandidateCardProps) {
  return (
    <Card className={cn(
      'transition-colors',
      isSelected && 'border-primary bg-primary/5',
      className
    )}>
      <CardHeader>
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={photo} />
            <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <CardTitle className="line-clamp-1">{name}</CardTitle>
            <div className="flex flex-wrap gap-2">
              {party && <Badge variant="outline">{party}</Badge>}
              {position && (
                <Badge variant="secondary">{position}</Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {bio && (
          <CardDescription className="line-clamp-3">
            {bio}
          </CardDescription>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          Registration ID: {registrationId}
        </p>
      </CardContent>
      {onSelect && (
        <CardFooter>
          <Button
            variant={isSelected ? "default" : "outline"}
            onClick={onSelect}
            className="w-full"
          >
            {isSelected ? 'Selected' : 'Select Candidate'}
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}