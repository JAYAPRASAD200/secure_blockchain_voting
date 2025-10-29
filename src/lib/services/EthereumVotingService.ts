import { ethers } from 'ethers'
import artifact from '@/artifacts/contracts/VotingSystem.sol/VotingSystem.json'

// Local type used for on-chain votes returned by this service.
// We don't reuse the in-memory DB `Vote` type because that shape is different.
export type LocalVote = {
  voterId: string
  candidateId: string
  timestamp: Date
}

export interface ElectionSummary {
  id: string
  name: string
  startTime: number
  endTime: number
  isActive: boolean
}

export class EthereumVotingService {
  private static instance: EthereumVotingService | null = null
  private provider: ethers.providers.JsonRpcProvider | null = null
  private contract: ethers.Contract | null = null

  private constructor() {
    const rpc = process.env.NEXT_PUBLIC_RPC_URL || process.env.NEXT_PUBLIC_ETH_RPC || 'http://127.0.0.1:8546'

    // Create a provider but don't throw if the RPC is down. We attempt
    // to probe the network and only initialise the contract after a
    // successful network probe. This avoids uncaught "could not detect network" errors
    // when the Hardhat node isn't running.
    try {
      const tmpProvider = new ethers.providers.JsonRpcProvider(rpc)
      // Probe network; handle failure gracefully
      tmpProvider.getNetwork().then((network) => {
        this.provider = tmpProvider
        const contractAddress = process.env.NEXT_PUBLIC_VOTING_CONTRACT_ADDRESS
        if (contractAddress) {
          const contractABI = (artifact as any).abi
          this.contract = new ethers.Contract(contractAddress, contractABI, this.provider!)
        }
      }).catch((err) => {
        console.warn('Ethereum provider not reachable at', rpc, err)
        this.provider = null
        this.contract = null
      })
    } catch (err) {
      console.warn('Failed to create Ethereum provider', err)
      this.provider = null
      this.contract = null
    }
  }

  public static getInstance(): EthereumVotingService {
    if (!EthereumVotingService.instance) {
      EthereumVotingService.instance = new EthereumVotingService()
    }
    return EthereumVotingService.instance
  }

  async getActiveElections(): Promise<string[]> {
    if (!this.contract) return []
    try {
      const ids: string[] = await this.contract.getActiveElections()
      return ids
    } catch (err) {
      console.error('getActiveElections failed', err)
      return []
    }
  }

  async getElectionSummary(electionId: string): Promise<ElectionSummary | null> {
    if (!this.contract) return null
    try {
      const raw: any = await this.contract.elections(electionId)
      return {
        id: electionId,
        name: raw.name || raw[0] || '',
        startTime: Number(raw.startTime || raw[1] || 0),
        endTime: Number(raw.endTime || raw[2] || 0),
        isActive: Boolean(raw.isActive || raw[3] || false),
      }
    } catch (err) {
      console.error('getElectionSummary failed', err)
      return null
    }
  }

  /**
   * Call on-chain getElectionResults which is public.
   */
  async getElectionResults(electionId: string): Promise<{ candidates: string[]; names: string[]; votes: number[] }> {
    if (!this.contract) return { candidates: [], names: [], votes: [] }
    try {
      const res: any = await this.contract.getElectionResults(electionId)
      const candidates: string[] = (res[0] || []).map((a: any) => a.toString())
      const names: string[] = res[1] || []
      const votes: number[] = (res[2] || []).map((n: any) => Number(n.toString()))
      return { candidates, names, votes }
    } catch (err) {
      console.error('getElectionResults failed', err)
      return { candidates: [], names: [], votes: [] }
    }
  }

  /**
   * Fetch votes by reading VoteCast events (public, works without owner privileges).
   */
  async getElectionVotes(electionId: string): Promise<LocalVote[]> {
    if (!this.contract) return []
    try {
      // VoteCast's electionId is NOT indexed in the Solidity contract,
      // so we can't provide it to the filter. Query all VoteCast events
      // and filter by electionId manually.
      const filter = this.contract.filters.VoteCast()
      const events = await this.contract.queryFilter(filter)

      const votes: LocalVote[] = []
      const prov = this.provider
      if (!prov) return []
      for (const ev of events) {
        try {
          const parsed = this.contract.interface.parseLog(ev)
          const evElectionId: string = parsed.args[0]
          // only include events for the requested electionId
          if (evElectionId !== electionId) continue
          const voter: string = parsed.args[1]
          const candidate: string = parsed.args[2]
          // derive timestamp from block
          const block = await prov.getBlock(ev.blockNumber)
          const ts = block && block.timestamp ? new Date(Number(block.timestamp) * 1000) : new Date()
          votes.push({ voterId: voter, candidateId: candidate, timestamp: ts })
        } catch (e) {
          console.warn('failed to parse VoteCast event', e)
        }
      }
      return votes
    } catch (err) {
      console.error('getElectionVotes failed', err)
      return []
    }
  }
}