import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const DATA_PATH = path.join(process.cwd(), 'data')
const VOTES_FILE = path.join(DATA_PATH, 'votes.json')

function ensureDataPath() {
  if (!fs.existsSync(DATA_PATH)) {
    fs.mkdirSync(DATA_PATH, { recursive: true })
  }
  if (!fs.existsSync(VOTES_FILE)) {
    fs.writeFileSync(VOTES_FILE, JSON.stringify([]))
  }
}

export async function GET() {
  try {
    ensureDataPath()
    const raw = fs.readFileSync(VOTES_FILE, 'utf8')
    const votes = JSON.parse(raw)
    return NextResponse.json(votes)
  } catch (e) {
    return NextResponse.json({ error: 'Failed to read votes' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    ensureDataPath()
    const body = await req.json()
    // basic validation
    if (!body || !body.voterId || !body.electionId || !body.candidateId) {
      return NextResponse.json({ error: 'Invalid vote payload' }, { status: 400 })
    }

    const raw = fs.readFileSync(VOTES_FILE, 'utf8')
    const votes = JSON.parse(raw)

    // prevent duplicate votes for same voter & election
    if (votes.some((v: any) => v.voterId === body.voterId && v.electionId === body.electionId)) {
      return NextResponse.json({ error: 'Voter already voted' }, { status: 409 })
    }

    const vote = {
      voterId: body.voterId,
      electionId: body.electionId,
      candidateId: body.candidateId,
      timestamp: body.timestamp || Date.now()
    }

    votes.push(vote)
    fs.writeFileSync(VOTES_FILE, JSON.stringify(votes, null, 2))

    return NextResponse.json({ success: true, vote })
  } catch (e) {
    console.error('Failed to persist vote', e)
    return NextResponse.json({ error: 'Failed to persist vote' }, { status: 500 })
  }
}
