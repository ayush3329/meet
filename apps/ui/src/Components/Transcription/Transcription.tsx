import { IoClose } from "react-icons/io5";

type SidebarType = 'none' | 'chat' | 'tasks' | 'transcription';

interface TranscriptionProps {
    toggleSidebar: (type: SidebarType) => void;
    transcriptionSection: boolean;
    transcriptionData: { username: string; color: string; data: string}[]
}

export default function Transcription({toggleSidebar,  transcriptionSection, transcriptionData}: TranscriptionProps) {
  return (
     <div className="sidebar-panel" style={{width: transcriptionSection ? "20%" : "0px", opacity: 1, border: transcriptionSection ? "1px solid #e0e0e0" : ""}}>
        
        {transcriptionSection &&<> 
            <div className="sidebar-header">
                <h5>Transcription</h5>
                <IoClose onClick={() => toggleSidebar('none')} size={40} style={{cursor:"pointer"}}/>
            </div>

            <div className="live-transcription">
                {
                    transcriptionData.map((item, index) => (
                        <div key={index} style={{display: "flex", marginBottom: "0.5rem"}}>
                            <div style={{width: "30px", height: "30px", borderRadius: "50%", backgroundColor: item.color, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "0.75rem", flexShrink: 0}}>
                                {item.username.slice(0, 2).toUpperCase()}
                            </div>
                            <div style={{marginLeft: "0.5rem", backgroundColor: "#f0f0f0", padding: "0.5rem", borderRadius: "0.375rem"}}>
                                {item.data}
                            </div>
                        </div>
                    ))
                }
            </div>
        </>}
    </div>
    
    

  )
}
