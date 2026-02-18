import { useEffect, useRef, useState } from "react";
import { convertFloat32ToInt16, getUserColor } from "../utility/utility";

interface SockerProps {
    setTranscriptionData: React.Dispatch<React.SetStateAction<{ username: string; data: string; color: string;}[]>>,
    url: string, 
    stream: MediaStream,
    mic: boolean,
    isSfuConnectionReady: boolean,
    setSuggestedQuestionsData: React.Dispatch<React.SetStateAction<string[]>>,
    setTasksData: React.Dispatch<React.SetStateAction<{ assignee: string; task: string;}[]>>
}

const useSocket = ({url, stream, mic,setTranscriptionData, isSfuConnectionReady, setSuggestedQuestionsData, setTasksData}: SockerProps) : [boolean, WebSocket | null] => {
    
    // We use refs to keep track of audio objects without re-triggering renders
    const audioContextRef = useRef<AudioContext | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const socketRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!stream || !isSfuConnectionReady || !url) return;

        const aiSocket = new WebSocket(url);
        aiSocket.binaryType = 'arraybuffer';
        socketRef.current = aiSocket;

        aiSocket.onopen = async () => {
            console.log("✅ AI Audio WS Connected");
            setIsConnected(true);
        };

        aiSocket.onclose = () => {
            console.log("WS Closed");
            setIsConnected(false);
        };

        aiSocket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            console.log("Ai Response ", data)
            if(data.type === "transcription"){
                setTranscriptionData((prev) => [...prev, {username: data.username, data: data.text, color: getUserColor(data.uid)}]);
            } else if(data.type === "suggest"){ 
                setSuggestedQuestionsData([...data.questions]);
            } else if(data.type === "action_item"){
                // Context
                setTasksData((prev)=>{
                    data.data.forEach((task: {assignee: string, task: string})=>{
                        prev.push({assignee: task.assignee, task: task.task})
                    })
                    return [...prev];
                })
            }
        }

        return ()=>{
          if (aiSocket) aiSocket.close();
        }
     
    }, [url, stream, isSfuConnectionReady]); 


    useEffect(() => {
        // Only run if mic is ON, stream exists, and socket is OPEN
        if (mic && stream && socketRef.current?.readyState === WebSocket.OPEN) {
            console.log("Creating Audio Context")
            // 1. Force 16kHz for the AI
            const audioContext = new AudioContext({ sampleRate: 16000 });
            audioContextRef.current = audioContext;

            const startAudio = async () => {
                // 2. Crucial: Browser security requires resume()
                await audioContext.resume();

                const source = audioContext.createMediaStreamSource(stream);
                const processor = audioContext.createScriptProcessor(4096, 1, 1);
                processorRef.current = processor;

                processor.onaudioprocess = (e: AudioProcessingEvent) => {
                    const inputData = e.inputBuffer.getChannelData(0);
                    const int16Data = convertFloat32ToInt16(inputData);
                    
                    if (socketRef.current?.readyState === WebSocket.OPEN) {
                        // Send the typed array directly
                        socketRef.current.send(int16Data);
                    }
                };

                source.connect(processor);
                processor.connect(audioContext.destination);
                console.log("🚀 Audio streaming active at 16kHz");
            };

            startAudio();

            return () => {
                console.log("🛑 Stopping audio streaming...");
                if (processorRef.current) {
                    processorRef.current.disconnect();
                    processorRef.current.onaudioprocess = null;
                }
                if (audioContextRef.current) {
                    audioContextRef.current.close();
                }
                if(!mic){
                
                }
            };
        }
    }, [mic, stream, url]); 


    return [ isConnected, socketRef.current ] 

};
export default useSocket;
