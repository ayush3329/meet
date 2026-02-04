import { Routes, Route} from 'react-router-dom';
import "./App.css"
import LoginPage from './page/login/login';
import Room from './page/Join-Meeting/room'; // This is meet.ejs
import { useRef } from 'react';
import JOCR from './page/Join-OR-Create-Room/JORCR';

function App() {
  const videoRef = useRef(null);  
  const streamRef = useRef(new MediaStream());
  
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={ <LoginPage /> } />
      <Route path="/" element={<LoginPage />} />

      {/* App Routes */}
      <Route path="/landing" element={ <JOCR /> } />
      <Route path="/meeting" element={<Room streamRef={streamRef} videoRef={videoRef}/>} />
    </Routes>
  );
}

export default App;