import React from 'react';
import Camera from '../Camera/Camera';
import Mic from '../Mic/Mic';
import { MdOutlineLaptop } from 'react-icons/md';
import { BsFillTelephoneXFill } from 'react-icons/bs';
import { CiChat1 } from 'react-icons/ci';
import { CgCaptions } from 'react-icons/cg';
import { useNavigate } from 'react-router-dom';
import { PiQuestionMark } from 'react-icons/pi';
import { FaTasks } from 'react-icons/fa';


interface ControlsProps {
  videoRef: React.RefObject<HTMLVideoElement|null>,
  socketRef: any,
  roomId: string,
  streamRef: React.RefObject<MediaStream>,
  setSideBar: React.Dispatch<React.SetStateAction<'none' | 'chat' | 'tasks' | 'transcription' | 'suggested question'>>,
}

const Controls = ({roomId, setSideBar, videoRef, streamRef, socketRef}: ControlsProps) => {
    const nav = useNavigate();

    return (

      <div className='footer'>
        <div className='controls-left'><span>{roomId}</span></div>
        <div className='controls-center'>

          <Mic videoRef={videoRef} streamRef={streamRef}/> {/* Mic */}
          <Camera videoRef={videoRef} streamRef={streamRef}/> {/* Camera */}
          
          <div  className="control-btn"  onClick={()=> console.log("Share screen")}>
            <MdOutlineLaptop size={24} />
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
      </div>
    );
}

export default Controls;


/*


<div id="meetingView" className="w-100 h-100 position-relative">
  <div className="video-container" >
  <Transcription toggleSidebar={toggleSidebar} transcriptionSection={transcriptionSection}/>
    <SFUClient videoRef={videoRef} roomId={roomId} username={username} socketRef={socketRef}/>
    <Chat toggleSidebar={toggleSidebar} chatSection={chatSection}/>
    <Tasks toggleSidebar={toggleSidebar} taskSection={taskSection}/>
  </div>
  <Controls socketRef={socketRef} videoRef={videoRef} setChatSection={setChatSection} setTaskSection={setTaskSection} setTranscriptionSection={setTranscriptionSection}/>
</div> 

*/
