import React from 'react';
import Camera from '../Camera/Camera';
import Mic from '../Mic/Mic';
import { MdOutlineScreenShare, MdOutlineStopScreenShare } from 'react-icons/md';
import { BsFillTelephoneXFill } from 'react-icons/bs';
import { CiChat1 } from 'react-icons/ci';
import { CgCaptions } from 'react-icons/cg';
import { useNavigate } from 'react-router-dom';
import { PiQuestionMark } from 'react-icons/pi';
import { FaTasks } from 'react-icons/fa';
 import { ToastContainer, toast } from 'react-toastify';


interface ControlsProps {
  socketRef: React.RefObject<import('socket.io-client').Socket | null>,
  roomId: string,
  streamRef: React.RefObject<MediaStream>,
  screenStreamRef: React.RefObject<MediaStream>
  isScreenActive: {producer: "host" | "remote" | "none", active: boolean},
  setIsScreenActive: React.Dispatch<React.SetStateAction<{producer: "host" | "remote" | "none", active: boolean}>>,
  setSideBar: React.Dispatch<React.SetStateAction<'none' | 'chat' | 'tasks' | 'transcription' | 'suggested question'>>,
}

const Controls = ({roomId, setSideBar, screenStreamRef, streamRef, socketRef, isScreenActive, setIsScreenActive}: ControlsProps) => {
    const nav = useNavigate();

    // const removeScreenStreams = ()=>{

    //   if(screenStreamRef.current.getVideoTracks().length > 0){
    //     console.log("Video Track exist")
    //     screenStreamRef.current.removeTrack(screenStreamRef.current.getVideoTracks()[0]);
    //   }
    //   if(screenStreamRef.current.getAudioTracks().length > 0){
    //     console.log("Audio Track exist")
    //     screenStreamRef.current.removeTrack(screenStreamRef.current.getAudioTracks()[0]);
    //   }

    //   console.log("video Ended ", screenStreamRef.current.getVideoTracks().length)
    //   console.log("Audio Ended ", screenStreamRef.current.getVideoTracks().length)
    // }
    
    const getScreenAccess = async()=>{
      
      if(isScreenActive.producer === "remote") {
        toast("Only one user can share at a time");
        return;
      }

      if(isScreenActive.active){
        const tracks = screenStreamRef.current?.getTracks();
        tracks.forEach(track => track.stop());
        setIsScreenActive({active: false, producer: "none"});
        // removeScreenStreams();
      } else{
          try{
            const stream = await navigator.mediaDevices.getDisplayMedia({video: true, audio: true });
            if(stream.getVideoTracks().length > 0){
              screenStreamRef.current.addTrack(stream.getVideoTracks()[0]);
            }
            if(stream.getAudioTracks().length > 0){
              screenStreamRef.current.addTrack(stream.getAudioTracks()[0]);
            }
            
            setIsScreenActive({active: true, producer: "host"})

            screenStreamRef.current.getVideoTracks()[0].onended = () => {
              // removeScreenStreams();
              setIsScreenActive({active: false, producer: "none"});
          };
        } catch(e){
          console.log("Unable to access screen")
        }
      }
    }


    return (

      <div className='footer'>
        <div className='controls-left'><span>{roomId}</span></div>
        <div className='controls-center'>

          <Mic  streamRef={streamRef}/> {/* Mic */}
          <Camera streamRef={streamRef}/> {/* Camera */}
          
          <div  className="control-btn"  onClick={getScreenAccess}>
            
            {
             isScreenActive.producer === "remote" ?  <MdOutlineScreenShare  size={24} /> :
              !isScreenActive ? <MdOutlineScreenShare  size={24} /> : <MdOutlineStopScreenShare size={24} /> 
            }
          </div> 

          <div  className="control-btn" style={{backgroundColor: "#ef476f"}}  onClick={() => {
              socketRef.current?.disconnect();
              nav("/landing")
              return;
          }}>
              <BsFillTelephoneXFill  size={20} color="white"/>
          </div> {/* Disconnect */}

          <div  className="control-btn"  onClick={() => {
            setSideBar(prev=> prev === 'chat' ? 'none' : 'chat')
          }}>
            <CiChat1 size={20}/>
          </div> {/* Chat */}

          <div  className="control-btn"  onClick={() => {
            setSideBar(prev=> prev === 'transcription' ? 'none' : 'transcription')
          }}>
            <CgCaptions size={20}/>
          </div> {/* Transcription */}

          <div  className="control-btn"  onClick={() => {
            setSideBar(prev=> prev === 'suggested question' ? 'none' : 'suggested question')
          }}>
            <PiQuestionMark  size={20}/>
          </div> {/* Suggested Questions */}

          <div  className="control-btn"  onClick={() => {
            setSideBar(prev=> prev === 'tasks' ? 'none' : 'tasks')
          }}>
            <FaTasks size={20}/>
          </div> {/* Tasks */}
  


        </div>
        <div className='controls-right'></div>
        <ToastContainer />
      </div>
    );
}

export default Controls;
