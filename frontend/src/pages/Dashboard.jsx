// import React, { useEffect } from 'react';
// import { initSocket, getSocket, disconnectSocket } from '../lib/socket';

// export default function Dashboard(){
//   useEffect(()=>{
//     const socket = initSocket();
//     socket.on('connect', ()=> console.log('socket connected', socket.id));
//     socket.on('disconnect', ()=> console.log('socket disconnected'));
//     return ()=> disconnectSocket();
//   }, []);

//   return (
//     <div>
//       <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>
//       <div className="bg-white p-4 rounded shadow">
//         This is a placeholder dashboard. Next steps: fetch projects, show boards & tasks, implement board route.
//       </div>
//     </div>
//   );
// }









// // src/pages/Dashboard.jsx
// import React, { useEffect, useState, useCallback } from 'react';
// import { Link } from 'react-router-dom';
// import api, { getProjects } from '../lib/api';
// import { initSocket, getSocket, disconnectSocket } from '../lib/socket';

// export default function Dashboard() {
//   const [projects, setProjects] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   // fetch projects from backend
//   const fetchProjects = useCallback(async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await getProjects(); // uses api.get('/projects')
//       // If your API returns { data: projects } or { projects }, adapt accordingly.
//       // Here we expect res.data to be an array of projects.
//       setProjects(res.data || []);
//     } catch (err) {
//       console.error('Failed to fetch projects:', err);
//       setError(err.response?.data?.message || err.message || 'Failed to load projects');
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     // fetch immediately
//     fetchProjects();

//     // init socket and listen for events
//     const socket = initSocket();
//     socket.on('connect', () => {
//       console.log('socket connected', socket.id);
//     });

//     // Example server events — adapt names to your backend:
//     socket.on('project:updated', (updatedProject) => {
//       // Replace or merge the updated project in state
//       setProjects(prev => {
//         const idx = prev.findIndex(p => p._id === updatedProject._id);
//         if (idx === -1) return [updatedProject, ...prev]; // new project
//         const copy = [...prev];
//         copy[idx] = { ...copy[idx], ...updatedProject };
//         return copy;
//       });
//     });

//     socket.on('task:created', ({ projectId, boardId, task }) => {
//       // Insert the new task into appropriate board
//       setProjects(prev => prev.map(p => {
//         if (p._id !== projectId) return p;
//         return {
//           ...p,
//           boards: (p.boards || []).map(b => {
//             if (b._id !== boardId) return b;
//             return { ...b, tasks: [...(b.tasks || []), task] };
//           })
//         };
//       }));
//     });

//     socket.on('task:moved', ({ projectId, fromBoardId, toBoardId, taskId, task }) => {
//       // Move task between boards optimistically (server will also emit project:updated)
//       setProjects(prev => prev.map(p => {
//         if (p._id !== projectId) return p;
//         const boards = (p.boards || []).map(b => {
//           if (b._id === fromBoardId) {
//             return { ...b, tasks: (b.tasks || []).filter(t => t._id !== taskId) };
//           }
//           if (b._id === toBoardId) {
//             return { ...b, tasks: [...(b.tasks || []), task] };
//           }
//           return b;
//         });
//         return { ...p, boards };
//       }));
//     });

//     socket.on('disconnect', () => {
//       console.log('socket disconnected');
//     });

//     // cleanup on unmount
//     return () => {
//       socket.off('project:updated');
//       socket.off('task:created');
//       socket.off('task:moved');
//       disconnectSocket();
//     };
//   }, [fetchProjects]);

//   if (loading) return <div className="text-center py-10">Loading projects…</div>;
//   if (error) return <div className="text-red-500">Error: {error}</div>;

//   return (
//     <div>
//       <div className="flex items-center justify-between mb-6">
//         <h1 className="text-2xl font-semibold">Dashboard</h1>
//         <Link to="/projects/new" className="text-sm bg-blue-600 text-white px-3 py-1 rounded">New Project</Link>
//       </div>

//       {projects.length === 0 ? (
//         <div className="bg-white p-6 rounded shadow">No projects found. Create one to get started.</div>
//       ) : (
//         <div className="grid md:grid-cols-2 gap-6">
//           {projects.map(project => (
//             <div key={project._id} className="bg-white p-4 rounded shadow">
//               <div className="flex justify-between items-start">
//                 <div>
//                   <h2 className="text-lg font-semibold">{project.name}</h2>
//                   <p className="text-sm text-slate-600">{project.description}</p>
//                 </div>
//                 <Link to={`/projects/${project._id}`} className="text-sm text-blue-600">Open</Link>
//               </div>

//               {/* Boards */}
//               <div className="mt-4 space-y-3">
//                 {Array.isArray(project.boards) && project.boards.length > 0 ? (
//                   <div className="flex gap-3 overflow-x-auto py-1">
//                     {project.boards.map(board => (
//                       <div key={board._id} className="min-w-[200px] border rounded p-2 bg-slate-50">
//                         <div className="flex justify-between items-center mb-2">
//                           <strong>{board.name}</strong>
//                           <span className="text-xs text-slate-500">{(board.tasks||[]).length}</span>
//                         </div>
//                         <div className="space-y-2">
//                           {(board.tasks || []).slice(0,4).map(task => (
//                             <div key={task._id} className="bg-white rounded p-2 text-sm shadow-sm">
//                               {task.title}
//                             </div>
//                           ))}
//                           {(board.tasks || []).length > 4 && (
//                             <div className="text-xs text-slate-500 mt-1">+{(board.tasks||[]).length - 4} more</div>
//                           )}
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   <div className="text-sm text-slate-500">No boards yet</div>
//                 )}
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }












// src/pages/Dashboard.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../lib/api';
import { initSocket, disconnectSocket } from '../lib/socket';
import NewProjectModal from '../components/NewProjectModal';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalBoards: 0,
    totalTasks: 0,
    activeTasks: 0,
    completedTasks: 0,
    totalMembers: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true); 
    setError(null);
    try {
      const res = await getDashboardStats();
      if (res.data.success) {
        setStats(res.data.data);
        setProjects(res.data.data.projects || []);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();

    const socket = initSocket();
    socket.on('connect', () => console.log('Dashboard socket connected', socket.id));

    // Listen for real-time updates
    socket.on('project:created', (project) => {
      console.log('Project created:', project);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('project:updated', (updatedProject) => {
      console.log('Project updated:', updatedProject);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('board:created', (data) => {
      console.log('Board created:', data);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('board:deleted', (data) => {
      console.log('Board deleted:', data);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('task:created', (data) => {
      console.log('Task created:', data);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('task:updated', (data) => {
      console.log('Task updated:', data);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('task:deleted', (data) => {
      console.log('Task deleted:', data);
      fetchDashboardData(); // Refresh all data
    });

    socket.on('task:moved', (data) => {
      console.log('Task moved:', data);
      fetchDashboardData(); // Refresh all data
    });

    return () => {
      socket.off('project:created');
      socket.off('project:updated');
      socket.off('board:created');
      socket.off('board:deleted');
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('task:deleted');
      socket.off('task:moved');
      disconnectSocket();
    };
  }, [fetchDashboardData]);

  function handleProjectCreated(project) {
    fetchDashboardData(); // Refresh all dashboard data instead of just adding project
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 font-medium">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="text-red-800 font-semibold">Error loading dashboard</h3>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back! 👋</h1>
              <p className="text-gray-600">Manage your projects and track progress in one place</p>
            </div>
            <button 
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create New Project
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Projects</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalProjects}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Boards</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalBoards}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h2a2 2 0 002-2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Tasks</p>
                <p className="text-3xl font-bold text-gray-900">{stats.activeTasks}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completedTasks}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalTasks}</p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Team Members</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalMembers}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Projects</h2>
          
          {projects.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No projects yet</h3>
              <p className="text-gray-600 mb-6">Get started by creating your first project to organize your work</p>
              <button 
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Your First Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <div key={project._id} className="group">
                  <Link to={`/projects/${project._id}`}>
                    <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer">
                      {/* Project Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                              {project.name}
                            </h3>
                            {/* Status Badge */}
                            <div className="flex items-center space-x-2">
                              {project.taskCount === 0 ? (
                                <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full">
                                  Planning
                                </span>
                              ) : project.completedTaskCount === project.taskCount && project.taskCount > 0 ? (
                                <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                                  Completed
                                </span>
                              ) : project.completedTaskCount > 0 ? (
                                <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                                  In Progress
                                </span>
                              ) : (
                                <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full">
                                  Not Started
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-gray-600 text-sm line-clamp-2">{project.description}</p>
                        </div>
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold text-lg ml-4">
                          {project.name.charAt(0).toUpperCase()}
                        </div>
                      </div>

                      {/* Project Stats */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h2m8-8V7a2 2 0 00-2-2h-2m0 16h2a2 2 0 002-2v-6a2 2 0 00-2-2h-2m-8 0V5" />
                            </svg>
                            <span>{project.boardCount || 0} boards</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{project.taskCount || 0} tasks</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <span>{project.memberCount || 0} members</span>
                          </div>
                        </div>
                        {/* Progress Bar */}
                        {/* {project.taskCount > 0 && (
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                                style={{ width: `${(project.completedTaskCount / project.taskCount) * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-xs text-gray-500">
                              {Math.round((project.completedTaskCount / project.taskCount) * 100)}%
                            </span>
                          </div>
                        )} */}
                      </div>

                      {/* Board Preview */}
                      {project.boards && project.boards.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-gray-700">Recent activity</h4>
                          <div className="grid grid-cols-1 gap-2">
                            {project.boards.slice(0, 2).map(board => (
                              <div key={board._id} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-medium text-gray-700">{board.name}</span>
                                  <span className="text-xs text-gray-500">{board.tasks?.length || 0} tasks</span>
                                </div>
                                {board.tasks && board.tasks.length > 0 && (
                                  <div className="flex -space-x-1">
                                    {board.tasks.slice(0, 3).map((task, index) => (
                                      <div
                                        key={task._id}
                                        className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-medium"
                                        style={{ zIndex: 3 - index }}
                                      >
                                        {task.title.charAt(0).toUpperCase()}
                                      </div>
                                    ))}
                                    {board.tasks.length > 3 && (
                                      <div className="w-6 h-6 bg-gray-400 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-medium">
                                        +{board.tasks.length - 3}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Button */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Click to open</span>
                          <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <NewProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleProjectCreated}
      />
    </div>
  );
}
