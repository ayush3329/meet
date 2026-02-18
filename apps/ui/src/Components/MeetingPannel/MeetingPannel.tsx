import { useEffect, useRef, useState } from "react";
import { Device } from "mediasoup-client";
import io, { Socket } from "socket.io-client";
import { AppDispatch, RootState } from "../../redux/states/store";
import { mediaState } from "../../types/redux-state-types";
import { useDispatch, useSelector } from "react-redux";
import { turnOffCamera, turnOffMic } from '../../redux/states/media-controls/mediaControlSlice';
import HostVideoTile from "../VideoTile/HostVideoTile/HostVideoTile";
import RemoteUsersVideoTile from "../VideoTile/RemoteUsersVideoTile/RemoteUsersVideoTile";
import {getUserColor} from "../../utility/utility"
import { RemotePeer, SFUInterface } from "../../types/MeetingPannelType";
import Controls from "../Controls/Controls";
import { useSearchParams } from "react-router-dom";
import Chat from "../Chat/Chat";
import Transcription from "../Transcription/Transcription";
import useSocket from "../../Hooks/useSocket";
import SuggestedQuestion from "../Sidebar-Sections/SuggestedQuestion/SuggestedQuestion";
import Tasks from "../Tasks/Tasks";
import Screen from "../Screen-Share/Screen";

export default function MeetingPannel({streamRef, username}: SFUInterface) {

  const transcriptionServerURL = "";
  // const transcriptionServerURL = "wss://2851-203-190-154-62.ngrok-free.app/ws";
  const sfuServerURL = "http://75.101.220.161:3000";
  
  // Refs
  const deviceRef = useRef(new Device());
  const containerRef = useRef<HTMLDivElement>(null);

  const sendTransportRef = useRef<any>(null);
  const recvTransportRef = useRef<any>(null);

  const videoProducerRef = useRef<any>(null);  
  const audioProducerRef = useRef<any>(null);

  const screenVideoProducerRef = useRef<any>(null);
  const screenAudioProducerRef = useRef<any>(null);
  
  const screenVideoConsumerRef = useRef<any>(null);
  const screenAudioConsumerRef = useRef<any>(null);
  
  const statsIntervalRef = useRef<any>(null);
  const socketRef = useRef<Socket | null>(null);

  const screenStreamRef = useRef<MediaStream>(new MediaStream());

  const [searchParams] = useSearchParams();
  const roomId = searchParams.get("roomid") || null;

  const dispatch = useDispatch<AppDispatch>();

  const mediaControl: mediaState = useSelector((state: RootState) => state.media);
  
  
  // State Variables
  const [isScreenActive, setIsScreenActive] = useState<{producer: "host" | "remote" | "none", active: boolean}>({producer: "none", active: false});
  const [tileSize, setTileSize] = useState({ width: 909, height: 511.3125 });
  const [remoteUsers, setRemoteUsers] = useState<RemotePeer[]>([]);
  const [isTransportReady, setIsTransportReady] = useState(false);
  const [isConnectionReady, setIsConnectionReady] = useState(false);
  const [questionsContex, setQuestionsContext] = useState<string>("");
  const [sideBar, setSideBar] = useState<'chat' | 'transcription' | 'tasks' | 'suggested question' | 'none'>('none');
  const [_isMeetingHost, setIsMeetingHost] = useState(false);
  
  const [transcriptionData, setTranscriptionData] = useState<{username: string, data: string, color: string}[]>([
    
    // {username: "Alice", data: "Welcome to the meeting! Let's discuss the project updates and blockers.", color: getUserColor("Alice")},
    // {username: "Bob", data: "I have completed the UI design for the dashboard, and it's ready for review.", color: getUserColor("Bob")},
    // {username: "Charlie", data: "I'm facing some issues with the API integration, and I might need some help.", color: getUserColor("Charlie")},
    // {username: "David", data: "The backend team has deployed the latest changes to the staging environment for testing.", color: getUserColor("David")},
    // {username: "Eve", data: "I suggest we prioritize fixing the critical bugs before adding new features.", color: getUserColor("Eve")},
    // {username: "Frank", data: "Can we schedule a follow-up meeting to discuss the next steps after this?", color: getUserColor("Frank")},
    // {username: "Grace", data: "I have some insights on the user feedback we received last week that I'd like to share.", color: getUserColor("Grace")},
    // {username: "Heidi", data: "The performance of the application has improved significantly after the recent optimizations.", color: getUserColor("Heidi")},
    // {username: "Ivan", data: "I will be on leave tomorrow, so please reach out to me today if you need any assistance.", color: getUserColor("Ivan")},
    // {username: "Judy", data: "Let's make sure to document all the changes we make during this sprint for future reference.", color: getUserColor("Judy")},
    // {username: "Karl", data: "I have some concerns about the timeline for the upcoming release, and we might need to adjust our priorities.", color: getUserColor("Karl")},
    // {username: "Leo", data: "The new feature we implemented has received positive feedback from the beta testers.", color: getUserColor("Leo")},
    // {username: "Mallory", data: "I think we should consider adding more automated tests to improve our test coverage.", color: getUserColor("Mallory")},
    // {username: "Nina", data: "The client has requested some changes to the design, and we need to discuss how to accommodate those.", color: getUserColor("Nina")},
    // {username: "Oscar", data: "I have some ideas for improving the user experience that I'd like to share with the team.", color: getUserColor("Oscar")},
    // {username: "Peggy", data: "We should also focus on improving our documentation to help new team members onboard more quickly.", color: getUserColor("Peggy")},
    // {username: "Quentin", data: "The recent code refactor has made the codebase cleaner and easier to maintain.", color: getUserColor("Quentin")},
    // {username: "Rupert", data: "I will be working on the integration with the third-party service next week, and I might need some support from the backend team.", color: getUserColor("Rupert")},
    // {username: "Sybil", data: "Let's make sure to have a clear plan for the next sprint and set achievable goals for the team.", color: getUserColor("Sybil")},
    // {username: "Trent", data: "I have some concerns about the security implications of the new feature we're developing, and we should discuss how to address those.", color: getUserColor("Trent")},
  ]);

  const [suggestedQuestionsData, setSuggestedQuestionsData] = useState<string[]>([
    // "Could you clarify if the instances mentioned are for production or testing, as that affects cost priorities?",
    // "Do we have performance metrics to ensure T2 micro instances meet our needs before switching from large instances?",
    // "What is the current status of the Docker image and instances, and are there any dependencies we should consider?",
    // "Can we set up a monitoring system to track the performance of T2 micro instances once deployed?",
    // "Are there any potential risks or limitations with using T2 micro instances that we should be aware of?",    
    // "What is the expected timeline for switching to T2 micro instances, and how will we handle the transition to minimize downtime?",
    // "Do we have a rollback plan in case we encounter issues with T2 micro instances after deployment?",
    // "How will switching to T2 micro instances impact our current budget, and are there any cost-saving measures we can implement alongside this change?",
    // "Have we considered the scalability of T2 micro instances, and do they align with our projected growth and traffic patterns?",
    // "What are the specific performance requirements for our application, and how do T2 micro instances compare to our current large instances in meeting those requirements?",
    // "Given the cost savings of T2 micro instances, can we allocate the budget saved towards other areas of the project, such as development or marketing?",
    // "Are there any specific workloads or components of our application that may not perform well on T2 micro instances, and how can we address those?",
    // "What is the expected impact on user experience when switching to T2 micro instances, and how can we ensure a smooth transition for our users?",
    // "Have we conducted any testing or benchmarking to compare the performance of T2 micro instances with our current large instances under realistic workloads?",
    // "How will switching to T2 micro instances affect our deployment and scaling strategies, and do we need to make any adjustments to accommodate the change?",
    // "Are there any potential security implications of using T2 micro instances, and how can we mitigate those risks?",
  ]);
  
  const [tasksData, setTasksData] = useState<{assignee: string, task: string}[]>([
    
    // {assignee: "Alice", task: "Complete the UI design for the dashboard."},
    // {assignee: "Bob", task: "Fix the API integration issues."},
    // {assignee: "Charlie", task: "Deploy the latest backend changes to staging."},
    // {assignee: "David", task: "Prioritize fixing critical bugs."},
    // {assignee: "Eve", task: "Schedule a follow-up meeting to discuss next steps."},

  ])

  const [isTranscriptionServerReady, transcriptionSocket] = useSocket({
    url: !transcriptionServerURL ? "" : `${transcriptionServerURL}?username=${username}&meetingId=${roomId}&uId=${socketRef.current?.id || ""}`,
    mic: mediaControl.mic,
    stream: streamRef.current as MediaStream,
    setTranscriptionData,
    isSfuConnectionReady: isConnectionReady,
    setSuggestedQuestionsData, 
    setTasksData
  });

  const removeScreenStreams = (streamType: "video" | "audio")=>{
    console.log("removeScreenStreams video: ",screenStreamRef.current.getVideoTracks().length, " audio: ", screenStreamRef.current.getAudioTracks().length )
    
    if(screenStreamRef.current.getVideoTracks().length > 0 && streamType === "video"){
      console.log("Video Track exist")
      screenStreamRef.current.removeTrack(screenStreamRef.current.getVideoTracks()[0]);
    }

    if(screenStreamRef.current.getAudioTracks().length > 0 && streamType === "audio"){
      console.log("Audio Track exist")
      screenStreamRef.current.removeTrack(screenStreamRef.current.getAudioTracks()[0]);
    }

  }

  

  // Logs
  useEffect(() => {
    if(transcriptionData.length > 0){ 
      console.log("TranscriptionData ", transcriptionData)
    }
  }, [transcriptionData]);

  useEffect(()=>{
    if(suggestedQuestionsData.length > 0){
      console.log("Suggested Questions Data ", suggestedQuestionsData)
    } 
  }, [suggestedQuestionsData])

  // Calculation Logic
  const calculateLayout = () => {
      const UserCount = remoteUsers.length + 1;
      if (UserCount === 0 || !containerRef.current) return;
      
      const CONTAINER_PADDING = 32;
      const GAP = 16;
      
      // Use offsetWidth/Height for more stable measurements during animations
      const containerWidth = containerRef.current.offsetWidth - CONTAINER_PADDING;
      const containerHeight = containerRef.current.offsetHeight - CONTAINER_PADDING;
      
      let bestWidth = 0; 
      let bestHeight = 0;

      for (let cols = 1; cols <= UserCount; cols++) {
        const rows = Math.ceil(UserCount / cols);
        const contentWidth = containerWidth - ((cols - 1) * GAP);
        const maxTileWidth = contentWidth / cols;
        const contentHeight = containerHeight - ((rows - 1) * GAP);
        const maxTileHeight = contentHeight / rows;

        let w = maxTileWidth;
        let h = w * (9 / 16);
        if (h > maxTileHeight) {
          h = maxTileHeight;
          w = h * (16 / 9);
        }
        if (w > bestWidth) { 
            bestWidth = w; 
            bestHeight = h; 
        }
      }
      setTileSize({ width: bestWidth, height: bestHeight });
  };

  // Optimized Resize Observer 
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let frameId: number;

    const resizeObserver = new ResizeObserver(() => {
      // cancel previous frame to avoid stacking updates during the transition
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        calculateLayout();
      });
    });

    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, [remoteUsers.length, sideBar]); 


  // Socket 
  const emit = (type: string, data = {}) => {
    return new Promise((resolve) => {
      socketRef.current?.emit(type, data, resolve);
    });
  };


  // Start and Resume Video Stream of Host User
  const startVideoBroadcast = async () => {
    if (!streamRef.current || !sendTransportRef.current) return;
    const videoTrack = streamRef.current.getVideoTracks()[0];
    if (!videoTrack) return;

    if (videoProducerRef.current && !videoProducerRef.current.closed) {
        await videoProducerRef.current.replaceTrack({ track: videoTrack });
        await videoProducerRef.current.resume();
        await emit("resume-stream", { kind: "video" });
        return;
    }

    try {
      const videoProducer = await sendTransportRef.current.produce({ 
        track: videoTrack,
        appData: { kind: "video", streamType: "video" }
      });
      videoProducerRef.current = videoProducer;
    } catch (err) {
      console.error("Failed to publish video", err);
    }
  };
  
  // Start Screen Sharing for Host User
  const startScreenBroadcast = async(track: MediaStreamTrack, type: "audio" | "video")=>{
    console.log("startScreenBroadcast")
    if(!screenStreamRef.current || !sendTransportRef.current) return;

    const screenProducer = await sendTransportRef.current.produce({
      track: track,
      appData: {kind: "screen", streamType: type}
    })

    if(type === "video") screenVideoProducerRef.current = screenProducer
    else screenAudioProducerRef.current = screenProducer
  }

  // Start and resume Audio Strem of Host User
  const startAudioBroadcast = async () => {
    if (!streamRef.current || !sendTransportRef.current) return;
    const audioTrack = streamRef.current.getAudioTracks()[0];
    if (!audioTrack) return;
    
    if (audioProducerRef.current && !audioProducerRef.current.closed){
       await audioProducerRef.current.replaceTrack({ track: audioTrack });
       await audioProducerRef.current.resume();
       await emit("resume-stream", { kind: "audio", streamType: "audio" });
       return;
    } 
    try {
      const producer = await sendTransportRef.current.produce({ 
        track: audioTrack,
        appData: { kind: "audio" }
      });
      audioProducerRef.current = producer;
    } catch (err) {
      console.error("Failed to publish audio", err);
    }
  };
  
  // Stop Audio and Video Stream of Host User
  const stopHardwareTrack = (kind: 'video' | 'audio') => {
    const stream = streamRef.current as MediaStream;
    if (!stream) return;
    const tracks = kind === 'video' ? stream.getVideoTracks() : stream.getAudioTracks();
    tracks.forEach(track => {
        track.stop();
        stream.removeTrack(track); 
    });
    // ensureStreamLink();
  };

  // Stop Screen Stream
  const stopScreenStream = async (kind: "video" | "audio") => {

    if(kind === "video"){
      console.log("Close Screen Video Producer")
      removeScreenStreams("video");
      const id = screenVideoProducerRef.current.id;
      screenVideoProducerRef.current.close();
      screenVideoProducerRef.current = null;
      console.log("screenVideoProducerRef.current ", screenVideoProducerRef.current);
      await emit("close-producer", { producerId: id, kind: "screen", streamType: "video" });
    } else {
      console.log("Close Screen Audio Producer")
      removeScreenStreams("audio");
      const id = screenAudioProducerRef.current.id;
      screenAudioProducerRef.current.close();
      screenAudioProducerRef.current = null;
      console.log("screenAudioProducerRef.current ", screenAudioProducerRef.current)
      await emit("close-producer", { producerId: id, kind: "screen", streamType: "audio" });
    }
  }


  const handleTurnOffCamera = async () => {
    if (videoProducerRef.current) {
      await videoProducerRef.current.pause();
      stopHardwareTrack("video");
      await emit("pause-producer", { kind: "video" });
    }    
    dispatch(turnOffCamera());
  };

  const handleTurnOffMic = async () => {
    if (audioProducerRef.current) {
      await audioProducerRef.current.pause();
      stopHardwareTrack('audio');
      await emit("pause-producer", { kind: "audio" });
    }
    dispatch(turnOffMic());
  };




/*-------------------------------------------Pause and Resume Remote Audio and Video Stream ----------------------------------------*/

  const pauseRemoteStream = (socketId: string, kind: string)=>{
    setRemoteUsers((prev)=> prev.map(user=> {
      if(user.socketId === socketId) {
        return {
          ...user,
          videoStream: kind === "video" ? null : user.videoStream,
          videoPaused: kind === "video" ? true : user.videoPaused,
          audioPaused: kind === "audio" ? true : user.audioPaused,
        };
      }
      return user;
    }));
  };

  const resumeRemoteStream = (socketId: string, kind: string)=>{
    setRemoteUsers((prev)=> prev.map(user=>{
      if(user.socketId === socketId){
        return {
          ...user,
          videoStream: kind === "video" ? new MediaStream([user.videoConsumer.track]): user.videoStream,
          videoPaused: kind === "video" ? false : user.videoPaused,
          audioPaused: kind === "audio" ? false : user.audioPaused,
          audioStream: kind === "audio" ? new MediaStream([user.audioConsumer.track]) : user.audioStream,
        }
      }
      return user;
    }));
  };




/*-------------------------------------------Consume Audio, Video and Screen stream---------------------------------------------------*/

  const consumeStream = async (producerId: string, socketId: string, username: string, kind: string) => {
    const { rtpCapabilities } = deviceRef.current;
    const data: any = await emit("consume", {
      producerId, 
      rtpCapabilities, 
      kind,
      consumerTransportId: recvTransportRef.current.id
    });

    const consumer = await recvTransportRef.current.consume({
      id: data.params.id,
      producerId: data.params.producerId,
      kind: data.params.kind,
      rtpParameters: data.params.rtpParameters,
    });

    const stream = new MediaStream([consumer.track]);
    socketRef.current?.emit("consumer-resume", { serverConsumerId: data.params.id, kind });

    setRemoteUsers(prev => {
        const existingUser = prev.find(u => u.socketId === socketId);
        if (existingUser) {
            return prev.map(u => {
                if (u.socketId === socketId) {
                    return {
                        ...u,
                        videoStream: kind === 'video' ? stream : u.videoStream,
                        videoConsumer: kind === 'video' ? consumer : u.videoConsumer,
                        videoPaused: kind === "video" ? false : u.videoPaused,
                        audioStream: kind === 'audio' ? stream : u.audioStream,
                        audioConsumer: kind === 'audio' ? consumer : u.audioConsumer,
                        audioPaused: kind === "audio" ? false : u.audioPaused,
                    };
                } else return u;
            });
        }
        return [...prev, {
            socketId,
            username: username,
            videoStream: kind === 'video' ? stream : null,
            audioStream: kind === 'audio' ? stream : null,
            videoConsumer: kind === 'video' ? consumer : null,
            audioConsumer: kind === 'audio' ? consumer : null,
            videoPaused: kind === "video" ? false : true,
            audioPaused: kind === "audio" ? false : true,
        }];
    });
  };

  const consumerScreenStream = async(producerId: string, _socketId: string, _username: string, kind: string, streamType: string)=>{
     
    const { rtpCapabilities } = deviceRef.current;

    const data: any = await emit("consume", {
      producerId, 
      rtpCapabilities, 
      kind,
      consumerTransportId: recvTransportRef.current.id,
      streamType
    });

    const screenConsumer = await recvTransportRef.current.consume({
      id: data.params.id,
      producerId: data.params.producerId,
      kind: data.params.kind,
      rtpParameters: data.params.rtpParameters,
    });
    
    const stream = new MediaStream([screenConsumer.track]);

    if(streamType === "video") {
      screenVideoConsumerRef.current = screenConsumer;
      screenStreamRef.current.addTrack(stream.getVideoTracks()[0]);
      console.log("Consuming Screen Video stream ")
    } else {
      screenAudioConsumerRef.current = screenConsumer;
      screenStreamRef.current.addTrack(stream.getAudioTracks()[0]);
      console.log("Consuming Screen Audio stream ")
    }

    socketRef.current?.emit("consumer-resume", { serverConsumerId: data.params.id, kind }); 

    setIsScreenActive({producer: "remote", active: true});

  }




/*-------------------------------------------Closing Video, Audio, Screen Video & Audio Producers-------------------------------------*/

  const closeConsumer = (socketId: string, kind: string) => {
      setRemoteUsers(prev => prev.map(user => {
          if (user.socketId === socketId) {
              const newUser = { ...user };
              if (kind === 'video') {
                  newUser.videoConsumer?.close();
                  newUser.videoConsumer = null;
                  newUser.videoStream = null;
              } else {
                  newUser.audioConsumer?.close();
                  newUser.audioConsumer = null;
                  newUser.audioStream = null;
              }
              return newUser;
          }
          return user;
      }));
  };


  const closeScreenConsumer = async(streamType: string)=>{

    if(streamType === "video"){
      await screenVideoConsumerRef.current.close();
      screenVideoConsumerRef.current = null;
      setIsScreenActive({active: false, producer: "none"});
      removeScreenStreams("video");
    } else{
      await screenAudioConsumerRef.current.close();
      screenAudioConsumerRef.current = null;
      setIsScreenActive({active: false, producer: "none"});
      removeScreenStreams("audio");
    }

  }





  const removePeer = (socketId: string) => {
      setRemoteUsers(prev => {
          const user = prev.find(u => u.socketId === socketId);
          if (user) {
              user.videoConsumer?.close();
              user.audioConsumer?.close();
          }
          return prev.filter(u => u.socketId !== socketId);
      });
  };




/*-------------------------------------------Producer Transport and Consumer Transport ---------------------------------------------*/

  const createProduceTransport = async () => {
    const data: any = await emit("createWebRtcTransport", { sender: true, roomId });
    const transport = deviceRef.current.createSendTransport(data.params);
    sendTransportRef.current = transport;

    transport.on("connect", ({ dtlsParameters }, callback, errback) => {
      emit("producer-transport-connect", { dtlsParameters, transportId: transport.id })
        .then(callback).catch(errback);
    });

    transport.on("produce", ({ rtpParameters, appData }, callback, errback) => {
      emit("transport-produce", { kind: appData.kind, rtpParameters, transportId: transport.id, 
        streamType: appData.kind === "screen" ? appData.streamType : appData.kind 
      }).then(({ id }: any) => callback({ id }))
      .catch(errback);
    });
  };

  const createConsumeTransport = async () => {
    const data: any = await emit("createWebRtcTransport", { sender: false, roomId });
    const transport = deviceRef.current.createRecvTransport(data.params);
    recvTransportRef.current = transport;

    transport.on("connect", ({ dtlsParameters }, callback, errback) => {
      emit("consumer-transport-connect", { dtlsParameters, transportId: transport.id })
        .then(callback).catch(errback);
    });
  };
  


  const init = async () => {
    try {
      const routerRtpCapabilities = await emit("getRouterRtpCapabilities", { roomId });
      if (!deviceRef.current.loaded) {
        await deviceRef.current.load({ routerRtpCapabilities: routerRtpCapabilities as any });
      }
      await createProduceTransport();
      await createConsumeTransport();
      setIsTransportReady(true);

      const existingProducers: any = await emit("getProducers", { roomId });
      for (const producerData of existingProducers) {
        console.log("Producer-> ", producerData.kind, " ", producerData.streamType)
        if(producerData.kind === "screen"){
          await consumerScreenStream(producerData.producerId, producerData.socketId, producerData.username, 
            producerData.kind, producerData.streamType
          )
        } else{
          await consumeStream(producerData.producerId, producerData.socketId, producerData.username, producerData.kind);
        }
      }
    } catch (error) {
      console.error("Init failed:", error);
    }
  };

    useEffect(()=>{
      console.log("isScreen ", isScreenActive.active, " ", isScreenActive.producer)
        if(isScreenActive.active && isScreenActive.producer === "host"){
          
          const videoTrack = screenStreamRef.current.getVideoTracks()[0];
          console.log(videoTrack, " ", screenVideoProducerRef.current)
          if(videoTrack !== undefined && !screenVideoProducerRef.current) startScreenBroadcast(videoTrack, "video");

          const audioTracks = screenStreamRef.current.getAudioTracks()[0];
          console.log(audioTracks, " ", screenAudioProducerRef.current)
          if(audioTracks !== undefined && !screenAudioProducerRef.current) startScreenBroadcast(audioTracks, "audio")
          
      } else if(!isScreenActive.active && isScreenActive.producer === "none"){
          if(screenVideoProducerRef.current) stopScreenStream("video");
          if(screenAudioProducerRef.current) stopScreenStream("audio");
      }
    }, [isScreenActive.active])

    useEffect(() => {
      socketRef.current = io(sfuServerURL,{
        query: { username, roomId },
      });

      socketRef.current.on("connect", () => {
        init();
        setIsConnectionReady(true);
      });

      socketRef.current.on("all-users", ({users, isAdmin}:{users: { socketId: string, username: string }[], isAdmin: boolean}) => {
         const initialPeers: RemotePeer[] = users.map(u => ({
             socketId: u.socketId,
             username: u.username,
             videoStream: null,
             audioStream: null,
             videoConsumer: null,
             audioConsumer: null,
             audioPaused: true,
             videoPaused: true
         }));
         setRemoteUsers(initialPeers);
         setIsMeetingHost(isAdmin);
      });

      socketRef.current.on("user-joined", (user: { socketId: string, username: string }) => {
         setRemoteUsers(prev => [...prev, {
             socketId: user.socketId,
             username: user.username,
             videoStream: null,
             audioStream: null,
             videoConsumer: null,
             audioConsumer: null,
             audioPaused: true,
             videoPaused: true
         }]);
      });

      socketRef.current.on("user-left", ({ socketId }: { socketId: string }) => {
         removePeer(socketId);
      });

      socketRef.current.on("new-producer", ({ producerId, socketId, kind, username, streamType }) => {
        console.log("New Producer ", kind, " ", streamType)
        if(kind === "screen"){
          consumerScreenStream(producerId, socketId, username, kind, streamType)
        } else{
          consumeStream(producerId, socketId, username, kind);
        }
      });

      socketRef.current.on("producer-closed", ({ socketId, kind, streamType }) => {
        console.log(kind, " producer closed ", streamType)
        if(kind === "screen"){
          closeScreenConsumer(streamType);
        } else{
          closeConsumer(socketId, kind);
        }
      });

      socketRef.current.on("remote-producer-paused", ({socketId, kind})=>{
        pauseRemoteStream(socketId, kind);
      });

      socketRef.current.on("remote-stream-resumed", ({socketId, kind})=>{
        resumeRemoteStream(socketId, kind);
      });
    
    return () => {
      console.log("SFU Server closing")
      socketRef.current?.disconnect();
      videoProducerRef.current?.close();
      audioProducerRef.current?.close();
      sendTransportRef.current?.close();
      recvTransportRef.current?.close();
      if(statsIntervalRef.current) clearInterval(statsIntervalRef.current);
    };
    }, []);

    useEffect(() => {
      if (mediaControl.camera && isTransportReady) startVideoBroadcast();
      else if (!mediaControl.camera && videoProducerRef.current) handleTurnOffCamera();
    }, [mediaControl.camera, isTransportReady]);

    useEffect(() => {
      if (mediaControl.mic && isTransportReady) startAudioBroadcast();
      else if (!mediaControl.mic && audioProducerRef.current) handleTurnOffMic();
    }, [mediaControl.mic, isTransportReady]);

  if(!isConnectionReady){
    return <div style={{ 
      height: "100vh", 
      width: "100vw", 
      backgroundColor: "#202124", 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      color: "white", 
      fontSize: "24px" }}>Connecting...</div>
  }

  return (
    <div className='main-cont'>
      <div className='wrapper'>        
        {
          isScreenActive.active ? // Screen Sharing is in progress
          <Screen 
            screenStreamRef={screenStreamRef.current}
            remoteUsers={remoteUsers}
            streamRef={streamRef}
            hostId={socketRef.current?.id || "You"}
            isScreenActive={isScreenActive}
          /> 
          :
           <div className='main-section' ref={containerRef}>
            <HostVideoTile 
              avatarColor={getUserColor(socketRef.current?.id || "You")}
              remoteUser={remoteUsers.length}
              height={`${tileSize.height}px`}
              width={`${tileSize.width}px`}
              username="You"
              streamRef={streamRef}
              isScreenActive={isScreenActive.active}
            />

            {remoteUsers.map((user) => (
                <RemoteUsersVideoTile 
                    username={user.username} 
                    user={user}
                    avatarColor={getUserColor(user.socketId)}
                    key={user.socketId}
                    
                    height={`${tileSize.height}px`}
                    width={`${tileSize.width}px`}

                    videoPaused={user.videoPaused}
                    videostream={user.videoStream} 
                    
                    audioStream={user.audioStream}
                    audioPaused={user.audioPaused}
                    
                />
            ))}
        </div>

        }

        
        <Chat toggleSidebar={setSideBar} chatSection={sideBar === "chat"} socketRef={socketRef} username={username || ""}/>
        <Transcription toggleSidebar={setSideBar} transcriptionSection={sideBar === "transcription"}
          transcriptionData={transcriptionData}
        />
        <SuggestedQuestion toggleSidebar={setSideBar} suggestedSection={sideBar === "suggested question"} 
          suggestedQuestions={suggestedQuestionsData} setQuestionsContext={setQuestionsContext} questionsContex={questionsContex}
          isConnectionReady={isTranscriptionServerReady} socket={transcriptionSocket}
        />
        
        <Tasks toggleSidebar={setSideBar} TasksSection={sideBar === "tasks"}
          TasksData={tasksData}
        />
        
      </div>

      <Controls 
          setSideBar={setSideBar}
          socketRef={socketRef} 
          roomId={roomId || ""}
          streamRef={streamRef}
          screenStreamRef={screenStreamRef}
          setIsScreenActive={setIsScreenActive}
          isScreenActive={isScreenActive}
      />
    </div>
  );
}