import { IoClose } from "react-icons/io5";
import { getUserColor } from "../../utility/utility";

type SidebarType = 'none' | 'chat' | 'tasks' | 'transcription';

interface TasksProps {
    toggleSidebar: (type: SidebarType) => void;
    TasksSection: boolean;
    TasksData: { assignee: string, task: string}[]
}

export default function Tasks({toggleSidebar, TasksSection, TasksData}: TasksProps) {
    console.log("TasksData ", TasksData)
    return (
     <div className="sidebar-panel" style={{width: TasksSection ? "20%" : "0px", opacity: 1, border: TasksSection ? "1px solid #e0e0e0" : ""}}>
        
        {TasksSection &&<> 
            <div className="sidebar-header">
                <h5>Assigned Tasks</h5>
                <IoClose onClick={() => toggleSidebar('none')} size={40} style={{cursor:"pointer"}}/>
            </div>

            <div className="live-transcription">
                {
                    TasksData.map((item, index) => (
                        <div key={index} style={{display: "flex", marginBottom: "0.5rem"}}>
                            <div style={{width: "30px", height: "30px", color: getUserColor(item.assignee) , display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", flexShrink: 0}}>
                                {item.assignee}
                            </div>
                            <div style={{marginLeft: "0.5rem", backgroundColor: "#f0f0f0", padding: "0.5rem", borderRadius: "0.375rem"}}>
                                {item.task}
                            </div>
                        </div>
                    ))
                }
            </div>
        </>}
    </div>
    
    

  )
}
