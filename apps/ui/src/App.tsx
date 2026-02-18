import { Routes, Route} from 'react-router-dom';
import "./App.css"
import Room from './page/Join-Meeting/room'; // This is meet.ejs
import JOCR from './page/Join-OR-Create-Room/JORCR';

function App() {
  
  
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/" element={<JOCR />} />

      {/* App Routes */}
      <Route path="/landing" element={ <JOCR /> } />
      <Route path="/meeting" element={<Room />} />
    </Routes>
  );
}

export default App;