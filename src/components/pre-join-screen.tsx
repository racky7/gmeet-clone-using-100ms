import { useEffect, useRef } from 'react'
import { Mic, MicOff, Video, VideoOff } from 'lucide-react'
import {
  useHMSActions,
  useHMSStore,
  selectIsLocalAudioEnabled,
  selectIsLocalVideoEnabled,
  selectLocalPeer,
  useAVToggle,
} from '@100mslive/react-sdk'
import { Button } from '@/components/ui/button'

export default function PreJoinScreen({ onJoin }: { onJoin: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  const localPeer = useHMSStore(selectLocalPeer)
  const isLocalAudioEnabled = useHMSStore(selectIsLocalAudioEnabled)
  const isLocalVideoEnabled = useHMSStore(selectIsLocalVideoEnabled)

  const hmsActions = useHMSActions()
  const { toggleAudio, toggleVideo } = useAVToggle()

  useEffect(
    function attachLocalVideoEffect() {
      async function attachVideo() {
        if (videoRef.current && localPeer?.videoTrack) {
          try {
            await hmsActions.attachVideo(localPeer.videoTrack, videoRef.current)
          } catch (error) {}
        }
      }

      attachVideo()
    },
    [localPeer, hmsActions],
  )

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="flex w-full max-w-6xl items-center gap-12">
        {/* Video Preview */}
        <div className="flex flex-1 flex-col">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
            {!localPeer ? (
              <div className="flex h-full items-center justify-center">
                <p className="text-muted-foreground">Initializing preview...</p>
              </div>
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover ${!isLocalVideoEnabled ? 'hidden' : ''}`}
                />
                {!isLocalVideoEnabled && (
                  <div className="flex h-full items-center justify-center">
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted-foreground/20">
                      <VideoOff className="h-12 w-12 text-muted-foreground" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          {/* Media Controls */}
          <div className="mt-6 flex justify-center gap-4">
            <Button
              variant={isLocalVideoEnabled ? 'secondary' : 'destructive'}
              size="icon-sm"
              onClick={toggleVideo}
              disabled={!localPeer}
              className="h-12 w-12 rounded-full"
              icon={isLocalVideoEnabled ? <Video /> : <VideoOff />}
            />

            <Button
              variant={isLocalAudioEnabled ? 'secondary' : 'destructive'}
              size="icon-sm"
              onClick={toggleAudio}
              disabled={!localPeer}
              className="h-12 w-12 rounded-full"
              icon={isLocalAudioEnabled ? <Mic /> : <MicOff />}
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold">Ready to join?</h1>
            <p className="mt-4 text-lg text-muted-foreground">Preview your camera and microphone</p>
          </div>

          <Button size="lg" onClick={onJoin} className="px-12 py-6 text-lg" disabled={!localPeer}>
            Join Now
          </Button>
        </div>
      </div>
    </div>
  )
}
