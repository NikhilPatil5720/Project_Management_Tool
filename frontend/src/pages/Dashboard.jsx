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
import api, { getProjects } from '../lib/api';
import { initSocket, getSocket, disconnectSocket } from '../lib/socket';
import NewProjectModal from '../components/NewProjectModal';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await getProjects();
      setProjects(res.data || []);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();

    const socket = initSocket();
    socket.on('connect', () => console.log('socket connected', socket.id));

    // Listen for server broadcast when other clients create a project
    socket.on('project:created', (project) => {
      setProjects(prev => {
        // avoid duplicates
        if (prev.some(p => p._id === project._id)) return prev;
        return [project, ...prev];
      });
    });

    // Optional: server emits project:updated etc (keep previous listeners if needed)
    socket.on('project:updated', (updatedProject) => {
      setProjects(prev => {
        const idx = prev.findIndex(p => p._id === updatedProject._id);
        if (idx === -1) return [updatedProject, ...prev];
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...updatedProject };
        return copy;
      });
    });

    return () => {
      socket.off('project:created');
      socket.off('project:updated');
      disconnectSocket();
    };
  }, [fetchProjects]);

  // called by NewProjectModal when project is created
  function handleProjectCreated(project) {
    // Optimistically add to UI if not present (server will broadcast to others)
    setProjects(prev => {
      if (prev.some(p => p._id === project._id)) return prev;
      return [project, ...prev];
    });
  }

  if (loading) return <div className="text-center py-10 text-gray-900 dark:text-white">Loading projects…</div>;
  if (error) return <div className="text-red-500 dark:text-red-400">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Dashboard</h1>
          <div className="flex gap-2">
            <button onClick={() => setModalOpen(true)} className="text-sm bg-blue-600 dark:bg-blue-700 text-white px-3 py-2 rounded hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors duration-200">New Project</button>
          </div>
        </div>

      <NewProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleProjectCreated}
      />

        {projects.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow-sm transition-colors duration-200">No projects found. Create one to get started.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map(project => (
              <div key={project._id} className="bg-white dark:bg-gray-800 p-4 rounded shadow-sm transition-colors duration-200">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{project.name}</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{project.description}</p>
                  </div>
                  <Link to={`/projects/${project._id}`} className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 ml-2">Open</Link>
                </div>

                <div className="mt-4 space-y-3">
                  {Array.isArray(project.boards) && project.boards.length > 0 ? (
                    <div className="flex gap-3 overflow-x-auto py-1">
                      {project.boards.map(board => (
                        <div key={board._id} className="min-w-[200px] border border-gray-200 dark:border-gray-600 rounded p-2 bg-slate-50 dark:bg-gray-700">
                          <div className="flex justify-between items-center mb-2">
                            <strong className="text-gray-900 dark:text-white">{board.name}</strong>
                            <span className="text-xs text-slate-500 dark:text-slate-400">{(board.tasks||[]).length}</span>
                          </div>
                          <div className="space-y-2">
                            {(board.tasks || []).slice(0,4).map(task => (
                              <div key={task._id} className="bg-white dark:bg-gray-600 rounded p-2 text-sm shadow-sm text-gray-900 dark:text-white">
                                {task.title}
                              </div>
                            ))}
                            {(board.tasks || []).length > 4 && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">+{(board.tasks||[]).length - 4} more</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-slate-500 dark:text-slate-400">No boards yet</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
