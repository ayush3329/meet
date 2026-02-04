import React, { useState, useEffect, useRef } from 'react';
import './JOCR.css';
import { Video, Keyboard, Link as LinkIcon, Plus, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import datopicLogo from "../../assets/images/datopiclogo.png"; 
import { useNavigate } from 'react-router-dom';
import { customAlphabet } from 'nanoid';

const JOCR = () => {
  const nav = useNavigate();
  const [time, setTime] = useState(new Date());
  const [meetingCode, setMeetingCode] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  // Update time
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);


    const alphabet = 'abcdefghijklmnopqrstuvwxyz';
    const generator = customAlphabet(alphabet, 10);
  
    function generateMeetingId() {
      const raw = generator(); // e.g., "jkisdfpqwe"
      
      // Format into abc-defg-hij
      return `${raw.slice(0, 3)}-${raw.slice(3, 7)}-${raw.slice(7, 10)}`;
    }
  

  const slides = [
    {
      title: "Your meeting is safe",
      desc: "No one can join a meeting unless invited or admitted by the host.",
      img: "https://www.gstatic.com/meet/user_edu_get_a_link_light_90698cd7b4ca04d3005c962a3756c42d.svg"
    },
    {
      title: "Get a link that you can share",
      desc: "Click New meeting to get a link that you can send to people you want to meet with.",
      img: "https://www.gstatic.com/meet/user_edu_scheduling_light_b352efa017e4f8f1ffda43e847820322.svg"
    }
  ];

  return (
    <div className="meet-container">
      <nav className="navbar">
        <div className="nav-left">
          <img src={datopicLogo} alt="Logo" height="32" />
          <span className="nav-logo-text">Meet</span>
        </div>
        <div className="nav-right">
          <span className="nav-info">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} • {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>
      </nav>

      <main className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Video calls and meetings for everyone</h1>
          <p className="hero-subtitle">Connect, collaborate and celebrate from anywhere with Google Meet</p>

          <div className="action-area">
            <div className="dropdown-wrapper">
              <button  className="new-meeting-btn"
                onClick={() =>{
                    const room = generateMeetingId();
                    nav(`/meeting?roomid=${room}`);
                }} 
              >
                <Video size={20} /> New meeting
              </button>

            </div>

            <div className="input-wrapper">
              <Keyboard size={20} color="#5f6368" />
              <input 
                type="text" 
                placeholder="Enter a code" 
                className="code-input"
                value={meetingCode}
                onChange={(e) => {
                    const room = e.target.value;
                    setMeetingCode(room);
                }}
              />
            </div>
            
            <button 
              disabled={!meetingCode} 
              className="join-btn" 
              onClick={()=>{
                nav(`/meeting?roomid=${meetingCode}`);
              }}
              style={{color: !meetingCode ? "#9aa0a6" : "#1a73e8", cursor: !meetingCode ? "default" : "pointer"}}
            >
              Join
            </button>
            
         

          </div>
        </div>

        <div className="carousel-area">
          <div className="carousel-container">
            <button 
              className="carousel-btn left"
              onClick={() => setCurrentSlide(prev => (prev === 0 ? slides.length - 1 : prev - 1))}
            >
              <ChevronLeft size={24} />
            </button>
            <div className="slide-content">
              <img src={slides[currentSlide].img} alt="" className="slide-img" />
              <h2 className="slide-title">{slides[currentSlide].title}</h2>
              <p className="slide-desc">{slides[currentSlide].desc}</p>
            </div>
            <button 
              className="carousel-btn right"
              onClick={() => setCurrentSlide(prev => (prev === slides.length - 1 ? 0 : prev + 1))}
            >
              <ChevronRight size={24} />
            </button>
          </div>
          <div className="dots-container">
            {slides.map((_, idx) => (
              <div key={idx} className={`dot ${currentSlide === idx ? 'active' : ''}`} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default JOCR;