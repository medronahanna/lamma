import { Outlet } from 'react-router-dom';
import Navbar from '../navigation/Navbar.jsx';
import Footer from './Footer.jsx';
export default function MainLayout() {
  return (<><Navbar /><main id="main"><Outlet /></main><Footer /></>);
}
