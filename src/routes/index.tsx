import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const Route = createFileRoute('/')({
  component: MainPage,
})

function MainPage() {
  const [roomCode, setRoomCode] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (roomCode.trim()) {
      navigate({ to: `/meet/${roomCode.trim()}` })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-8 px-4">
        <h1 className="text-4xl font-bold text-center">
          Video calls and meetings for everyone
        </h1>

        <form onSubmit={handleSubmit} className="flex w-full max-w-md gap-2">
          <Input
            type="text"
            placeholder="Enter your room code"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            className="flex-1"
          />
          <Button type="submit">Continue</Button>
        </form>
      </div>
    </div>
  )
}
