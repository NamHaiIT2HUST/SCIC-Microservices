import { AlertTriangle } from 'lucide-react';
import BuildingMap from '../components/dashboard/BuildingMap';
import NodeDetail from '../components/dashboard/NodeDetail';
import NodeList from '../components/dashboard/NodeList';
import StatCards from '../components/dashboard/StatCards';
import Header from '../components/layout/Header';
import { useFireStore } from '../store/useFireStore';

export default function Dashboard() {
  const hasGlobalFire = useFireStore((s) => s.hasGlobalFire);

  return (
    <div className="app-container">
      <Header />

      {hasGlobalFire && (
        <div className="alert-banner">
          <AlertTriangle size={16} /> PHÁT HIỆN CHÁY — HỆ THỐNG ĐANG KÍCH HOẠT SƠ TÁN TOÀN DIỆN
        </div>
      )}

      <div style={{ padding: '20px 24px 0' }}>
        <StatCards />
      </div>

      <div className="main-content">
        <NodeList />
        <BuildingMap />
        <NodeDetail />
      </div>
    </div>
  );
}
