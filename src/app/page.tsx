 'use client'
 'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/components/auth-provider'
import { ShieldCheck, Wallet } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { db } from '@/lib/in-memory-db'

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState('voter')

  // Get users from the shared in-memory database
  const voters = db.getVoters()
  const admins = db.getAdmins()

  // Login States
  const [voterId, setVoterId] = useState('')
  const [voterPassword, setVoterPassword] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')

  // Voter Registration States
  const [isRegisteringVoter, setIsRegisteringVoter] = useState(false)
  const [newVoterId, setNewVoterId] = useState('')
  const [newVoterEmail, setNewVoterEmail] = useState('')
  const [newVoterPassword, setNewVoterPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Admin Registration States
  const [isRegisteringAdmin, setIsRegisteringAdmin] = useState(false)
  const [newAdminEmail, setNewAdminEmail] = useState('')
  const [newAdminPassword, setNewAdminPassword] = useState('')
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('')

  const { login, isLoading } = useAuth()

  const handleVoterLogin = async () => {
    if (!voterId || !voterPassword) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please enter your Email and Password.',
      })
      return
    }

    try {
      const voters = db.getVoters()
      const voter = voters.find(v => v.email === voterId)
      
      if (!voter) {
        throw new Error('Voter not found')
      }

      await login(voterId, voterPassword)
      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error instanceof Error ? error.message : 'Invalid credentials',
      })
    }
  }

  const handleAdminLogin = async () => {
    if (!adminEmail || !adminPassword) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Please enter your Email and Password.',
      })
      return
    }

    try {
      await login(adminEmail, adminPassword)
      toast({
        title: 'Welcome back!',
        description: 'You have successfully logged in.',
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error instanceof Error ? error.message : 'Invalid credentials',
      })
    }
  }

  const handleVoterRegister = async () => {
    if (!newVoterEmail || !newVoterPassword || !confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please fill out all fields.',
      })
      return
    }
    if (newVoterPassword !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Passwords do not match.',
      })
      return
    }

    try {
      const auth = (await import('@/lib/auth')).default.getInstance()
      await auth.register(newVoterEmail, newVoterPassword, 'voter')
      toast({
        title: 'Registration Successful',
        description: 'You can now log in with your new credentials.',
      })
      setIsRegisteringVoter(false)
      // Clear registration form
      setNewVoterId('')
      setNewVoterEmail('')
      setNewVoterPassword('')
      setConfirmPassword('')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error instanceof Error ? error.message : 'An error occurred',
      })
    }
  }

  const handleAdminRegister = async () => {
    if (!newAdminEmail || !newAdminPassword || !confirmAdminPassword) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please fill out all fields.',
      })
      return
    }
    if (newAdminPassword !== confirmAdminPassword) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Passwords do not match.',
      })
      return
    }

    try {
      const auth = (await import('@/lib/auth')).default.getInstance()
      await auth.register(newAdminEmail, newAdminPassword, 'admin')
      toast({
        title: 'Admin Registration Successful',
        description: 'You can now log in with your new admin credentials.',
      })
      setIsRegisteringAdmin(false)
      // Clear registration form
      setNewAdminEmail('')
      setNewAdminPassword('')
      setConfirmAdminPassword('')
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error instanceof Error ? error.message : 'An error occurred',
      })
    }
  }

  return (
    <div className="container mx-auto flex h-full items-center justify-center">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-primary" />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            AnonVote
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            A Secure Voting System using Blockchain
          </p>
        </div>
        <Tabs
          defaultValue="voter"
          className="w-full"
          value={activeTab}
          onValueChange={setActiveTab}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="voter">Voter</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>
          <TabsContent value="voter">
            <Card>
              {isRegisteringVoter ? (
                <>
                  <CardHeader>
                    <CardTitle>Create Voter Account</CardTitle>
                    <CardDescription>
                      Enter your details to create a new account.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-voter-email">Email</Label>
                      <Input
                        id="new-voter-email"
                        type="email"
                        placeholder="your@email.com"
                        value={newVoterEmail}
                        onChange={(e) => setNewVoterEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-voter-password">New Password</Label>
                      <Input
                        id="new-voter-password"
                        type="password"
                        value={newVoterPassword}
                        onChange={(e) => setNewVoterPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirm Password</Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      onClick={handleVoterRegister}
                    >
                      Create Account
                    </Button>
                    <Button
                      variant="link"
                      className="w-full"
                      onClick={() => setIsRegisteringVoter(false)}
                    >
                      Back to Login
                    </Button>
                  </CardContent>
                </>
              ) : (
                <>
                  <CardHeader>
                    <CardTitle>Voter Sign In</CardTitle>
                    <CardDescription>
                      Enter your credentials to access the voting system.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="voter-id">Email</Label>
                      <Input
                        id="voter-id"
                        type="email"
                        placeholder="Enter your email"
                        value={voterId}
                        onChange={(e) => setVoterId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="voter-password">Password</Label>
                      <Input
                        id="voter-password"
                        type="password"
                        value={voterPassword}
                        onChange={(e) => setVoterPassword(e.target.value)}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      onClick={handleVoterLogin}
                    >
                      Sign In as Voter
                    </Button>
                    <Button
                      variant="link"
                      className="mt-4 w-full"
                      onClick={() => setIsRegisteringVoter(true)}
                    >
                      Create a new account
                    </Button>
                  </CardContent>
                </>
              )}
            </Card>
          </TabsContent>
          <TabsContent value="admin">
            <Card>
              {isRegisteringAdmin ? (
                <>
                  <CardHeader>
                    <CardTitle>Create Admin Account</CardTitle>
                    <CardDescription>
                      Enter your details to create a new admin account.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-admin-email">Email</Label>
                      <Input
                        id="new-admin-email"
                        type="email"
                        placeholder="admin@example.com"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="new-admin-password">New Password</Label>
                      <Input
                        id="new-admin-password"
                        type="password"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm-admin-password">
                        Confirm Password
                      </Label>
                      <Input
                        id="confirm-admin-password"
                        type="password"
                        value={confirmAdminPassword}
                        onChange={(e) => setConfirmAdminPassword(e.target.value)}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      onClick={handleAdminRegister}
                    >
                      Create Account
                    </Button>
                    <Button
                      variant="link"
                      className="w-full"
                      onClick={() => setIsRegisteringAdmin(false)}
                    >
                      Back to Login
                    </Button>
                  </CardContent>
                </>
              ) : (
                <>
                  <CardHeader>
                    <CardTitle>Administrator Sign In</CardTitle>
                    <CardDescription>
                      Access the admin dashboard to manage elections.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="admin-email">Email</Label>
                      <Input
                        id="admin-email"
                        type="email"
                        placeholder="admin@example.com"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admin-password">Password</Label>
                      <Input
                        id="admin-password"
                        type="password"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      onClick={handleAdminLogin}
                    >
                      Sign In as Admin
                    </Button>
                    <Button
                      variant="link"
                      className="mt-4 w-full"
                      onClick={() => setIsRegisteringAdmin(true)}
                    >
                      Create a new account
                    </Button>
                  </CardContent>
                </>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

