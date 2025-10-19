import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react'
import {
  useHMSActions,
  useHMSStore,
  selectIsLocalAudioEnabled,
  selectIsLocalVideoEnabled,
  selectLocalPeer,
  selectPeers,
  selectIsConnectedToRoom,
  useAVToggle,
} from '@100mslive/react-sdk'
import { Button } from '@/components/ui/button'
import VideoTile from './video-tile'

export default function MeetingRoom({ roomCode }: { roomCode: string }) {
  const peers = useHMSStore(selectPeers)
  const isConnected = useHMSStore(selectIsConnectedToRoom)
  const localPeer = useHMSStore(selectLocalPeer)
  const isLocalAudioEnabled = useHMSStore(selectIsLocalAudioEnabled)
  const isLocalVideoEnabled = useHMSStore(selectIsLocalVideoEnabled)

  const hmsActions = useHMSActions()
  const { toggleAudio, toggleVideo } = useAVToggle()

  const handleToggleAudio = () => {
    if (toggleAudio) {
      toggleAudio()
    }
  }

  const handleToggleVideo = () => {
    if (toggleVideo) {
      toggleVideo()
    }
  }

  const handleLeave = async () => {
    try {
      await hmsActions.leave()
      window.location.reload()
    } catch (error) {
      console.error('Leave failed:', error)
    }
  }

  if (!isConnected) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Connecting to room...</p>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      <div className="flex shrink-0 items-center justify-between border-b p-4">
        <div>
          <h1 className="text-xl font-semibold">Room: {roomCode}</h1>
          <p className="text-sm text-muted-foreground">
            {peers.length} participant{peers.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Video Grid */}
      <div className="relative flex-1 overflow-hidden p-4">
        {peers.length === 1 ? (
          // Single participant - show full screen
          <div className="h-full w-full">
            {peers.map((peer) => (
              <VideoTile key={peer.id} peer={peer} isLocal={peer.id === localPeer?.id} />
            ))}
          </div>
        ) : (
          // Multiple participants - show remote peers in grid and local peer in PiP
          <>
            {/* Remote peers grid */}
            <div
              className={`grid h-full gap-4 ${
                peers.length === 2
                  ? 'grid-cols-1'
                  : peers.length === 3
                    ? 'grid-cols-2 grid-rows-1'
                    : peers.length <= 4
                      ? 'grid-cols-2 grid-rows-2'
                      : 'grid-cols-3'
              }`}
            >
              {peers
                .filter((peer) => peer.id !== localPeer?.id)
                .map((peer) => (
                  <VideoTile key={peer.id} peer={peer} isLocal={false} isPiP={false} />
                ))}
            </div>

            {/* Local peer - Picture in Picture */}
            {localPeer && (
              <div className="absolute bottom-20 right-8 z-10 h-48 w-64 overflow-hidden rounded-lg border-2 border-white shadow-2xl">
                <VideoTile peer={localPeer} isLocal={true} isPiP={true} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Controls Bar */}
      <div className="shrink-0 border-t bg-background p-6">
        <div className="mx-auto flex max-w-md items-center justify-center gap-4">
          <Button
            variant={isLocalAudioEnabled ? 'secondary' : 'destructive'}
            size="icon"
            onClick={handleToggleAudio}
            className="h-14 w-14 rounded-full"
            icon={isLocalAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
          />

          <Button
            variant={isLocalVideoEnabled ? 'secondary' : 'destructive'}
            size="icon"
            onClick={handleToggleVideo}
            className="h-14 w-14 rounded-full"
            icon={isLocalVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
          />

          <Button
            variant="destructive"
            size="icon"
            onClick={handleLeave}
            className="h-14 w-14 rounded-full"
            icon={<PhoneOff className="h-5 w-5" />}
          />
        </div>
      </div>
    </div>
  )
}
