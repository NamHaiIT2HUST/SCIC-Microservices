import { BrowserRouter, Route, Routes } from 'react-router-dom';
import SidebarNav from './components/layout/SidebarNav';
import { useRealtimeFeed } from './hooks/useRealtimeFeed';
import Dashboard from './pages/Dashboard';
import GraphPage from './pages/GraphPage';
import Logs from './pages/Logs';

function App() {
  useRealtimeFeed();

  return (
    <BrowserRouter>
      <div className="app-layout">
        <SidebarNav />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/graph" element={<GraphPage />} />
            <Route path="/logs" element={<Logs />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
