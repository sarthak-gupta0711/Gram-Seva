import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ComplaintForm from "./components/ComplaintForm";
import Dashboard from "./pages/Dashboard";
import TrackComplaint from "./pages/TrackComplaint";
import Analytics from "./pages/Analytics";
import Help from "./pages/Help";
import Community from "./pages/Community";
import Chatbot from "./components/Chatbot";
import { LanguageProvider } from "./contexts/LanguageContext";
import { AuthProvider } from "./contexts/AuthContext";
import { ChatbotProvider } from "./contexts/ChatbotContext";
import "./App.css";

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ChatbotProvider>
          <Router>
            <Navbar />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/complaint" element={<ComplaintForm />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/track" element={<TrackComplaint />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/help" element={<Help />} />
              <Route path="/community" element={<Community />} />
            </Routes>
            <Chatbot />
          </Router>
        </ChatbotProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
