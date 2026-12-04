import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

const Home = lazy(() => import('../pages/Home/Home.jsx'));
const Login = lazy(() => import('../pages/Auth/Login.jsx'));
const Signup = lazy(() => import('../pages/Auth/Signup.jsx'));
const Discover = lazy(() => import('../pages/Discover/Discover.jsx'));
const Categories = lazy(() => import('../pages/Discover/Categories.jsx'));
const ActivityDetails = lazy(() => import('../pages/ActivityDetails/ActivityDetails.jsx'));
const CreateActivity = lazy(() => import('../pages/CreateActivity/CreateActivity.jsx'));
const Rankings = lazy(() => import('../pages/Rankings/Rankings.jsx'));
const Profile = lazy(() => import('../pages/Profile/Profile.jsx'));
const Messages = lazy(() => import('../pages/Messages/Messages.jsx'));
const Friends = lazy(() => import('../pages/Friends/Friends.jsx'));
const Notifications = lazy(() => import('../pages/Notifications/Notifications.jsx'));
const Admin = lazy(() => import('../pages/Admin/Admin.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<p className="container" role="status">Loading…</p>}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="discover" element={<Discover />} />
          <Route path="categories" element={<Categories />} />
          <Route path="activities/:id" element={<ActivityDetails />} />
          <Route path="rankings" element={<Rankings />} />
          <Route path="profile/:id" element={<Profile />} />
          <Route element={<ProtectedRoute allow={['user']} />}>
            <Route path="messages" element={<Messages />} />
            <Route path="profile" element={<Profile />} />
            <Route path="create" element={<CreateActivity />} />
            <Route path="friends" element={<Friends />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
          <Route element={<ProtectedRoute allow={['admin']} />}>
            <Route path="admin/*" element={<Admin />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
