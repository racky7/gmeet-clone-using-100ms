import { useEffect, useRef } from 'react'
import { MicOff } from 'lucide-react'
import { useHMSActions, useHMSStore, selectIsPeerAudioEnabled } from '@100mslive/react-sdk'
import type { HMSPeer } from '@100mslive/react-sdk'
import { cn } from '@/lib/utils'

export default function VideoTile({
  peer,
  isLocal,
  isPiP = false,
}: {
  peer: HMSPeer
  isLocal: boolean
  isPiP?: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const hmsActions = useHMSActions()
  const isAudioEnabled = useHMSStore(selectIsPeerAudioEnabled(peer.id))

  useEffect(
    function attachVideoEffect() {
      const videoElement = videoRef.current
      const attachVideo = async () => {
        if (videoElement && peer.videoTrack) {
          try {
            await hmsActions.attachVideo(peer.videoTrack, videoElement)
          } catch {
            // Silently handle video attachment errors
          }
        }
      }
      attachVideo()

      return () => {
        if (videoElement && peer.videoTrack) {
          hmsActions.detachVideo(peer.videoTrack, videoElement)
        }
      }
    },
    [peer.videoTrack, hmsActions],
  )

  const hasVideo = !!peer.videoTrack

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-muted">
      {hasVideo ? (
        <video ref={videoRef} autoPlay playsInline muted={isLocal} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <div
            className={cn(
              'flex items-center justify-center rounded-full bg-muted-foreground/20',
              isPiP ? 'h-16 w-16' : 'h-24 w-24',
            )}
          >
            <span className={cn('font-semibold text-muted-foreground', isPiP ? 'text-xl' : 'text-3xl')}>
              {peer.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* Peer Info Overlay */}
      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent',
          isPiP ? 'p-2' : 'p-3',
        )}
      >
        <div className="flex items-center justify-between">
          <span className={cn(isPiP ? 'text-xs' : 'text-sm', 'font-medium text-white')}>
            {isLocal ? 'You' : peer.name}
          </span>
          {!isAudioEnabled && <MicOff className={cn(isPiP ? 'h-3 w-3 text-white' : 'h-4 w-4 text-white')} />}
        </div>
      </div>
    </div>
  )
}
