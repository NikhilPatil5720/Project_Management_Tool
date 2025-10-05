// import React from 'react';
// import { Routes, Route } from 'react-router-dom';
// import Login from './pages/auth/login';
// import Register from './pages/auth/Register';
// import Dashboard from './pages/Dashboard';
// import ProtectedRoute from './components/ProtectedRoute';
// import Layout from './components/Layout';

// export default function App(){
//   return (
//     <Layout>
//       <Routes>
//         <Route path="/login" element={<Login/>} />
//         <Route path="/register" element={<Register/>} />
//         <Route path="/" element={
//           <ProtectedRoute>
//             <Dashboard/>
//           </ProtectedRoute>
//         } />
//       </Routes>
//     </Layout>
//   );
// }





import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import Dashboard from './pages/Dashboard';
import ProjectPage from './pages/ProjectPage';
import Login from './pages/auth/login';
import Register from './pages/auth/Register';
import './index.css';

function App() {
  const token = localStorage.getItem('token');

  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={token ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/projects/:id" element={token ? <ProjectPage /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
