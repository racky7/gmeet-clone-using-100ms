import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useHMSActions, useHMSStore, selectIsInPreview, selectIsConnectedToRoom } from '@100mslive/react-sdk'
import { Button } from '@/components/ui/button'
import MeetingRoom from '@/components/meeting-room'
import PreJoinScreen from '@/components/pre-join-screen'

export const Route = createFileRoute('/meet/$roomCode')({
  component: MeetPage,
})

function MeetPage() {
  const { roomCode } = Route.useParams()
  const [isInvalidRoom, setIsInvalidRoom] = useState(false)
  const isConnected = useHMSStore(selectIsConnectedToRoom)
  const isInPreview = useHMSStore(selectIsInPreview)
  const hmsActions = useHMSActions()

  useEffect(() => {
    const initPreview = async () => {
      try {
        const authToken = await hmsActions.getAuthTokenByRoomCode({
          roomCode,
        })

        await hmsActions.preview({
          authToken,
          settings: {
            isAudioMuted: false,
            isVideoMuted: false,
          },
          rememberDeviceSelection: true,
        })
      } catch (error) {
        setIsInvalidRoom(true)
        console.error('Preview failed:', error)
      }
    }

    if (!isInPreview && !isConnected) {
      initPreview()
    }
  }, [roomCode, hmsActions, isInPreview, isConnected])

  const handleJoin = async () => {
    const authToken = await hmsActions.getAuthTokenByRoomCode({
      roomCode,
    })

    try {
      await hmsActions.join({
        userName: 'Guest',
        authToken,
      })
    } catch (error) {
      console.error('Join failed:', error)
    }
  }

  if (isInvalidRoom) {
    return (
      <div className="mt-10 flex w-full flex-col items-center justify-center">
        <div>Invalid Room</div>
        <Button>Return to Home</Button>
      </div>
    )
  }

  return isConnected ? <MeetingRoom roomCode={roomCode} /> : <PreJoinScreen onJoin={handleJoin} />
}
