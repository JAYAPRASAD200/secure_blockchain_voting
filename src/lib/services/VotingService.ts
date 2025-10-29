import { Blockchain, Vote } from '../blockchain/Blockchain';
import { db } from '@/lib/in-memory-db';
import { CryptoUtil } from '@/lib/services/CryptoUtil';

export interface ElectionData {
    id: string;
    name: string;
    candidates: string[];
    startTime: number;
    endTime: number;
}

export default class VotingService {
    private static instance: VotingService;
    private blockchain: Blockchain;
    private currentElection: ElectionData | null = null;
    private cryptoUtil: CryptoUtil;

    private constructor() {
        this.blockchain = new Blockchain();
        this.cryptoUtil = CryptoUtil.getInstance();

        // Only set the admin key if a private key is available (server-side).
        const privateKey = this.cryptoUtil.getPrivateKey();
        if (privateKey) {
            this.blockchain.setAdminKey(privateKey);
        } else {
            // Running in browser or no private key available; do not set admin key.
            console.warn('VotingService: admin private key not available; blockchain admin operations will be restricted in this environment.');
        }
    }

    public static getInstance(): VotingService {
        if (!VotingService.instance) {
            VotingService.instance = new VotingService();
        }
        return VotingService.instance;
    }

    public startElection(electionData: ElectionData): void {
        console.log('Starting election with data:', electionData);
        this.currentElection = {
            ...electionData,
            startTime: new Date(electionData.startTime).getTime(),
            endTime: new Date(electionData.endTime).getTime()
        };
        console.log('Election initialized:', this.currentElection);
    }

    public endElection(): void {
        this.currentElection = null;
        // Mine any remaining votes into a block
        this.blockchain.minePendingVotes();
    }

    public async castVote(voterId: string, candidateId: string, electionId: string): Promise<boolean> {
        console.log('Attempting to cast vote:', { voterId, candidateId, electionId });
        
        if (!this.currentElection) {
            console.error('No active election initialized');
            throw new Error('No active election');
        }

        console.log('Current election:', this.currentElection);

        if (this.currentElection.id !== electionId) {
            console.error('Election ID mismatch:', {
                current: this.currentElection.id,
                requested: electionId
            });
            throw new Error('Election ID mismatch');
        }

        // Check if election is active
        const now = Date.now();
        console.log('Time check:', {
            now,
            start: this.currentElection.startTime,
            end: this.currentElection.endTime
        });
        
        if (now < this.currentElection.startTime || now > this.currentElection.endTime) {
            console.error('Election timing error:', {
                now: new Date(now),
                start: new Date(this.currentElection.startTime),
                end: new Date(this.currentElection.endTime)
            });
            throw new Error('Election is not currently active');
        }

        // Check if voter has already voted
        const hasVoted = db.hasVoterVoted(voterId, electionId);
        console.log('Voter vote check:', { voterId, electionId, hasVoted });
        
        if (hasVoted) {
            throw new Error('Voter has already cast a vote in this election');
        }

        const vote: Vote = {
            voterId,
            candidateId,
            timestamp: Date.now()
        };

        try {
            console.log('Adding vote to blockchain:', vote);
            // Add vote to blockchain
            this.blockchain.addVote(vote);
            
            console.log('Adding vote to in-memory database');
            // Add vote to in-memory database
            db.addVote({
                voterId,
                electionId,
                candidateId
            });

            // Mine block after every 5 votes for better performance
            const pendingCount = this.blockchain.getPendingVotesCount();
            console.log('Pending votes count:', pendingCount);
            
            if (pendingCount >= 5) {
                console.log('Mining pending votes');
                this.blockchain.minePendingVotes();
            }

            console.log('Vote successfully cast');
            return true;
        } catch (error) {
            console.error('Error in casting vote:', error);
            throw new Error(error instanceof Error ? error.message : 'Failed to cast vote');
        }
    }

    public getElectionResults(): Record<string, number> {
        if (!this.currentElection) {
            throw new Error('No active election');
        }

        const results: Record<string, number> = {};
        this.currentElection.candidates.forEach(candidateId => {
            const votes = this.blockchain.getVotesByCandidateId(candidateId);
            results[candidateId] = votes.length;
        });

        return results;
    }

    public hasVoterVoted(voterId: string): boolean {
        const votes = this.blockchain.getVotesByVoterId(voterId);
        return votes.length > 0;
    }

    public verifyElectionIntegrity(): boolean {
        return this.blockchain.isChainValid();
    }

    public getCurrentElection(): ElectionData | null {
        return this.currentElection;
    }

    // For admin purposes
    public getBlockchainState() {
        return {
            isValid: this.blockchain.isChainValid(),
            totalVotes: this.blockchain.getAllVotes().length,
            chainLength: this.blockchain.getChainLength()
        };
    }
}