import React, { useEffect, useRef } from 'react'
import { RemotePeer } from '../../types/MeetingPannelType'
import { getUserColor } from '../../utility/utility'
import RemoteUsersVideoTile from '../VideoTile/RemoteUsersVideoTile/RemoteUsersVideoTile'
import HostVideoTile from '../VideoTile/HostVideoTile/HostVideoTile';


interface ScreenProps {
    screenStreamRef: MediaStream
    remoteUsers: RemotePeer[],
    hostId: string
    streamRef: React.RefObject<MediaStream>,
    isScreenActive: {producer: "remote" | "host" | "none", active: boolean}
}

export default function Screen({screenStreamRef, remoteUsers, streamRef, hostId, isScreenActive}: ScreenProps) {
    console.log("Video ", screenStreamRef.getVideoTracks().length)
    console.log("Audio ", screenStreamRef.getAudioTracks().length)
    const localVideoRef = useRef<HTMLVideoElement>(null);
    useEffect(() => {
        if (localVideoRef.current && screenStreamRef) {
            localVideoRef.current.srcObject = screenStreamRef;
        }
    }, []);
  return (
    <>
        <div className="screen">
            <video ref={localVideoRef} autoPlay playsInline style={{width: "100%", height: "100%"}}/>
        </div>

        <div className='screen-main-section'>
            
            <HostVideoTile 
                avatarColor={getUserColor(hostId)}
                remoteUser={remoteUsers.length}
                height={"25%"}
                width={"80%"}
                username="You"
                streamRef={streamRef}
                isScreenActive={isScreenActive.active}
            />

            {remoteUsers.map((user) => (
                <RemoteUsersVideoTile 
                    user={user}
                    videoPaused={user.videoPaused}
                    avatarColor={getUserColor(user.socketId)}
                    key={user.socketId}
                    height={"25%"}
                    width={"80%"}
                    videostream={user.videoStream} 
                    audioStream={user.audioStream}
                    audioPaused={user.audioPaused}
                    username={user.username} 
                />
            ))}
            {/* {children} */}


        </div>
    
    
    
    </>
  )
}
