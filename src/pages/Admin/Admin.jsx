import { Navigate, Route, Routes } from 'react-router-dom';
import Overview from './Overview.jsx';
import AdminUsers from './AdminUsers.jsx';
import AdminActivities from './AdminActivities.jsx';
import AdminCategories from './AdminCategories.jsx';
import AdminReports from './AdminReports.jsx';

export default function Admin() {
  return (
    <Routes>
      <Route index element={<Overview />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="activities" element={<AdminActivities />} />
      <Route path="categories" element={<AdminCategories />} />
      <Route path="reports" element={<AdminReports />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
