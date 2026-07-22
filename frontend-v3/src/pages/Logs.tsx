import EventLogList from '../components/logs/EventLogList';
import SensorCharts from '../components/logs/SensorCharts';
import Header from '../components/layout/Header';

export default function Logs() {
  return (
    <div className="app-container">
      <Header />
      <div className="page-scroll">
        <div className="page-header">
          <div>
            <h1>Lịch sử &amp; Nhật ký</h1>
          </div>
        </div>

        <SensorCharts />
        <EventLogList />
      </div>
    </div>
  );
}
