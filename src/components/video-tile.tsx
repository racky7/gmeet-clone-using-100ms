import { useEffect, useRef } from 'react'
import { MicOff } from 'lucide-react'
import { useHMSActions, useHMSStore, selectIsLocalAudioEnabled } from '@100mslive/react-sdk'
import type { HMSPeer } from '@100mslive/react-sdk'

export default function VideoTile({ peer, isLocal }: { peer: HMSPeer; isLocal: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const hmsActions = useHMSActions()
  const isAudioEnabled = useHMSStore(selectIsLocalAudioEnabled)
  console.log('peer - ', peer)

  useEffect(() => {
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
  }, [peer.videoTrack, hmsActions])

  const hasVideo = !!peer.videoTrack

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-muted">
      {hasVideo ? (
        <video ref={videoRef} autoPlay playsInline muted={isLocal} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-muted-foreground/20">
            <span className="text-3xl font-semibold text-muted-foreground">{peer.name.charAt(0).toUpperCase()}</span>
          </div>
        </div>
      )}

      {/* Peer Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-white">
            {peer.name} {isLocal && '(You)'}
          </span>
          {isLocal && !isAudioEnabled && <MicOff className="h-4 w-4 text-white" />}
        </div>
      </div>
    </div>
  )
}
