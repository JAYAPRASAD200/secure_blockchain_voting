"use client"

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import VotingService from '@/lib/services/VotingService';
import { ElectionData } from '@/lib/services/VotingService';
import { useToast } from '@/hooks/use-toast';

export function VotingComponent() {
    const [election, setElection] = React.useState<ElectionData | null>(null);
    const [loading, setLoading] = React.useState(false);
    const [hasVoted, setHasVoted] = React.useState(false);
    const { toast } = useToast();
    const votingService = VotingService.getInstance();

    React.useEffect(() => {
        const currentElection = votingService.getCurrentElection();
        setElection(currentElection);
        
        // Check if user has already voted
        if (currentElection) {
            const voted = votingService.hasVoterVoted("current-user-id"); // Replace with actual user ID
            setHasVoted(voted);
        }
    }, [votingService]);

    const handleVote = React.useCallback(async (candidateId: string) => {
        try {
            setLoading(true);
            if (!election) {
                throw new Error('No active election');
            }
            
            // Get voter ID from your auth system
            const voterId = "voter"; // This should come from your auth system
            
            await votingService.castVote(voterId, candidateId, election.id);
            setHasVoted(true);
            toast({
                title: "Success",
                description: "Your vote has been recorded successfully",
            });
        } catch (error) {
            console.error('Voting error:', error);
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to cast vote",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    }, [election, toast, votingService]);

    if (!election) {
        return <div>No active election</div>;
    }

    if (hasVoted) {
        return <div>Thank you for voting!</div>;
    }

    return (
        <div className="grid gap-4">
            <h2 className="text-2xl font-bold">{election.name}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {election.candidates.map((candidateId) => (
                    <Card key={candidateId} className="p-4">
                        <h3 className="font-semibold">{candidateId}</h3>
                        <Button
                            onClick={() => handleVote(candidateId)}
                            disabled={loading}
                            className="mt-2 w-full"
                        >
                            {loading ? "Processing..." : "Vote"}
                        </Button>
                    </Card>
                ))}
            </div>
        </div>
    );
}