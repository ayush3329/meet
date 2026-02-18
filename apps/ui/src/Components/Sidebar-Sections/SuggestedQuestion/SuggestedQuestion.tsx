import { IoClose, IoSend } from "react-icons/io5";

type SidebarType = 'none' | 'chat' | 'tasks' | 'transcription';

interface SuggestedQuestionProps {
    toggleSidebar: (type: SidebarType) => void;
    suggestedSection: boolean;
    suggestedQuestions: string[];
    setQuestionsContext: React.Dispatch<React.SetStateAction<string>>,
    questionsContex: string,
    isConnectionReady: boolean,
    socket: WebSocket | null
}

export default function SuggestedQuestion({ toggleSidebar, suggestedSection, suggestedQuestions, 
    questionsContex, setQuestionsContext, isConnectionReady, socket }: SuggestedQuestionProps) {
    // console.log("Suggested Question ", suggestedQuestions)

    const handleSend = () => {
        if (!questionsContex.trim()) return;
        if(!isConnectionReady || !socket) {
            console.log("Socket not connected");
            return;
        }
        const payload = {
            type: "update_persona",
            persona: questionsContex.trim()
        };
        socket.send(JSON.stringify(payload));
        console.log("Sending:", questionsContex);
        setQuestionsContext("");
    };

    return (
        <div 
            className={`question-sidebar-panel ${suggestedSection ? "open" : ""}`}
            style={{ width: suggestedSection ? "20%" : "0px" }}
        >
            {suggestedSection && (
                <>
                    <div className="question-sidebar-header">
                        <h5>Suggested Questions</h5>
                        <IoClose onClick={() => toggleSidebar('none')} className="close-icon" />
                    </div>

                    <div className="suggested-content-area">
                        {suggestedQuestions.map((item, index) => (
                            <div key={index} className="suggested-item">
                                {item}
                            </div>
                        ))}
                    </div>

                    <div className="input-footer">
                        <div className="section-wrapper">
                            <input 
                                value={questionsContex} 
                                onChange={(e) => setQuestionsContext(e.target.value)}
                                placeholder="Set your question context..."
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button onClick={handleSend} className="send-btn">
                                <IoSend />
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}