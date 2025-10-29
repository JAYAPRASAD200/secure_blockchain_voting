// This is a simple in-memory "database" to store users during development.
// In a real application, you would replace this with a proper database solution.

export type User = {
  voterId: string
  email: string
  password: string // Make password required
}

type Admin = {
  email: string
  password: string // Make password required
}

export type Candidate = {
  id: string
  name: string
  email: string
}

export type Election = {
  id: string
  name: string
  startTime: string
  endTime: string
  candidates: string[] // Array of candidate IDs
}

export type Vote = {
  voterId: string
  electionId: string
  candidateId: string
}

const initialVoters: User[] = [
  { voterId: 'voter', password: 'password', email: 'voter@example.com' },
]
const initialAdmins: Admin[] = [
  { email: 'admin@example.com', password: 'password' },
]

class InMemoryDatabase {
  private voters: User[]
  private admins: Admin[]
  private candidates: Candidate[]
  private elections: Election[]
  private votes: Vote[]

  constructor() {
    console.log('Initializing InMemoryDatabase')
    
    // Try to load state from localStorage
    if (typeof window !== 'undefined') {
      const savedState = localStorage.getItem('db_state')
      if (savedState) {
        const state = JSON.parse(savedState)
        this.voters = state.voters || [...initialVoters]
        this.admins = state.admins || [...initialAdmins]
        this.candidates = state.candidates || []
        this.elections = state.elections || []
        this.votes = state.votes || []
      } else {
        this.voters = [...initialVoters]
        this.admins = [...initialAdmins]
        this.candidates = []
        this.elections = []
        this.votes = []
      }
    } else {
      this.voters = [...initialVoters]
      this.admins = [...initialAdmins]
      this.candidates = []
      this.elections = []
      this.votes = []
    }

    console.log('Initial state:', {
      voters: this.voters,
      admins: this.admins,
      elections: this.elections
    })
  }

  // Helper method to persist state to localStorage
  private persistState() {
    if (typeof window !== 'undefined') {
      const state = {
        voters: this.voters,
        admins: this.admins,
        candidates: this.candidates,
        elections: this.elections,
        votes: this.votes
      }
      localStorage.setItem('db_state', JSON.stringify(state))
      console.log('State persisted to localStorage:', state)
    }
  }

  // User Methods
  getVoters() {
    return [...this.voters]
  }

  addVoter(voter: User) {
    if (!voter.email || !voter.password || !voter.voterId) {
      throw new Error('Voter must have email, password, and voterId')
    }
    if (this.voters.some((v) => v.email === voter.email)) {
      throw new Error('Voter with this email already exists')
    }
    this.voters.push({
      email: voter.email,
      password: voter.password,
      voterId: voter.voterId
    })
    this.persistState()
  }

  // Admin Methods
  getAdmins() {
    return [...this.admins]
  }

  addAdmin(admin: Admin) {
    if (this.admins.some((a) => a.email === admin.email)) return
    this.admins.push(admin)
    this.persistState()
  }

  // Candidate Methods
  getCandidates() {
    return [...this.candidates]
  }

  addCandidate(candidate: Candidate) {
    this.candidates.push(candidate)
    this.persistState()
  }

  // Remove a candidate by id. Also remove candidate references from any elections.
  removeCandidate(candidateId: string) {
    const before = this.candidates.length
    this.candidates = this.candidates.filter((c) => c.id !== candidateId)
    const after = this.candidates.length
    if (before === after) {
      // nothing removed
      return false
    }

    // Remove candidate from any elections it was part of
    this.elections = this.elections.map((e) => ({
      ...e,
      candidates: e.candidates.filter((id) => id !== candidateId),
    }))

    this.persistState()
    console.log(`Candidate ${candidateId} removed. Current candidates:`, this.candidates)
    return true
  }

  // Election Methods
  getElections() {
    console.log('Getting elections:', this.elections)
    return [...this.elections]
  }

  addElection(election: Election) {
    if (!election.id || !election.name || !election.startTime || !election.endTime || !election.candidates) {
      console.error('Invalid election data:', election)
      throw new Error('Invalid election data')
    }
    this.elections.push(election)
    this.persistState()
    console.log('Added election. Current elections:', this.elections)
  }

  // Vote Methods
  getVotes() {
    return [...this.votes]
  }

  addVote(vote: Vote) {
    // Prevent double voting
    if (this.hasVoterVoted(vote.voterId, vote.electionId)) {
      console.warn('This voter has already voted in this election.')
      return false
    }

    this.votes.push(vote)
    // Persist the updated votes array to localStorage so the client-side
    // view reflects that the voter has voted and prevents repeat voting
    this.persistState()
    return true
  }

  // Remove an election by id. Also removes any votes associated with the election.
  removeElection(electionId: string) {
    const before = this.elections.length
    this.elections = this.elections.filter((e) => e.id !== electionId)
    const after = this.elections.length
    if (before === after) {
      // nothing removed
      return false
    }

    // Remove votes for the deleted election as well
    this.votes = this.votes.filter((v) => v.electionId !== electionId)
    this.persistState()
    console.log(`Election ${electionId} removed. Current elections:`, this.elections)
    return true
  }

  hasVoterVoted(voterId: string, electionId: string): boolean {
    return this.votes.some(
      (v) => v.voterId === voterId && v.electionId === electionId
    )
  }

  // Development helper method to clear database
  clearDatabase() {
    this.voters = [...initialVoters]
    this.admins = [...initialAdmins]
    this.candidates = []
    this.elections = []
    this.votes = []
    if (typeof window !== 'undefined') {
      localStorage.removeItem('db_state')
    }
    console.log('Database cleared')
  }
}

// Create a single, shared instance of the database
export const db = new InMemoryDatabase()
