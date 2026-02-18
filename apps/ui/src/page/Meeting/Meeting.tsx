import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MeetingPannel from '../../Components/MeetingPannel/MeetingPannel';

const Meeting = ({ videoRef: _videoRef, streamRef }: { videoRef: React.RefObject<null>; streamRef: React.RefObject<MediaStream> }) => {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const roomId = searchParams.get('roomid') ?? null;
  const username = searchParams.get('username') ?? null;

  useEffect(() => {
    if (!roomId || !username) nav('/room');
  }, [roomId, username, nav]);

  return (
    <div className="main-cont">
      <MeetingPannel streamRef={streamRef} username={username ?? ''} />
    </div>
  );
};

export default Meeting;
