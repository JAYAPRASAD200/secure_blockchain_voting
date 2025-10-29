import { db, type Election, type Candidate } from '@/lib/in-memory-db';
import VotingService from '@/lib/services/VotingService';

export class BlockchainVotingAdapter {
    private static instance: BlockchainVotingAdapter;
    private votingService: VotingService;

    private constructor() {
        this.votingService = VotingService.getInstance();
    }

    public static getInstance(): BlockchainVotingAdapter {
        if (!BlockchainVotingAdapter.instance) {
            BlockchainVotingAdapter.instance = new BlockchainVotingAdapter();
        }
        return BlockchainVotingAdapter.instance;
    }

    public initializeElection(election: Election): void {
        this.votingService.startElection({
            id: election.id,
            name: election.name,
            candidates: election.candidates,
            startTime: new Date(election.startTime).getTime(),
            endTime: new Date(election.endTime).getTime()
        });
    }

    public async castVote(voterId: string, electionId: string, candidateId: string): Promise<void> {
        // The VotingService will handle both blockchain and in-memory db updates
        await this.votingService.castVote(voterId, candidateId, electionId);
    }

    public hasVoterVoted(voterId: string): boolean {
        return this.votingService.hasVoterVoted(voterId);
    }

    public getElectionResults(electionId: string): Record<string, number> {
        return this.votingService.getElectionResults();
    }

    public verifyElectionIntegrity(): boolean {
        return this.votingService.verifyElectionIntegrity();
    }
}