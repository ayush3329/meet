import { useCallback, useEffect, useRef, useState } from "react";
import { convertFloat32ToInt16 } from "../utility/utility";

const useSocket = (url: string, stream: MediaStream, mic: boolean) => {
    // We use refs to keep track of audio objects without re-triggering renders
    const audioContextRef = useRef<AudioContext | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const socketRef = useRef<WebSocket | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        if (!stream) return;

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

        // CLEANUP: This runs when the component disappears
        return ()=>{
          if (aiSocket) aiSocket.close();
        }
     
    }, [url, stream]); // Restart if URL or Stream changes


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
                for(let i=0; i<10; i++){
                  console.log(int16Data[i]);
                }
                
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


    return { isConnected, socket: socketRef.current }

};
export default useSocket;
