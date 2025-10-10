
# ProjectFlow - Project Management Tool 🚀

A modern, full-stack project management application built with React, Node.js, and MongoDB. Features real-time collaboration, beautiful glass-morphism UI, role-based access control, and comprehensive project tracking capabilities.

![Project Management Tool](https://img.shields.io/badge/Status-Active-brightgreen)
![React](https://img.shields.io/badge/React-18.2.0-blue)
![Node.js](https://img.shields.io/badge/Node.js-Latest-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Latest-green)

## ✨ Features

### 🔐 Authentication & Authorization
- **User Registration & Login** with JWT authentication
- **Role-based Access Control** (Admin, Project Manager, Member)
- **Smart Landing Pages** - Admins land on admin dashboard, users on user dashboard
- **Profile Management** - Edit profile information and change passwords
- **Secure Logout** - Easy access logout buttons throughout the application

### 👥 User Management
- **Admin Dashboard** - Comprehensive admin interface with glass-morphism design
- **User Role Management** - Assign and modify user roles
- **Team Management** - Create and manage teams and team leaders
- **Project Member Management** - Add/remove members from projects

### 📊 Project Management
- **Project Creation & Overview** - Create and manage multiple projects
- **Project Analytics** - Track completion rates, task statistics, and progress
- **Dashboard Statistics** - Real-time project metrics and insights
- **Project Member Collaboration** - Invite team members via email

### 📋 Task Management
- **Kanban Board Interface** - Drag-and-drop task management
- **Task Creation & Editing** - Create detailed tasks with descriptions
- **Task Assignment** - Assign tasks to project members
- **Task Status Tracking** - Todo, In Progress, Done status management
- **Due Dates & Priorities** - Set deadlines and priority levels
- **File Attachments** - Upload and manage task attachments

### 💬 Collaboration
- **Real-time Comments** - Add comments to tasks for collaboration
- **Socket.io Integration** - Real-time updates across all connected users
- **Activity Notifications** - Stay updated with project activities

### 🎨 Modern UI/UX
- **Glass-morphism Design** - Beautiful, modern interface with backdrop blur effects
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Dark/Light Theme Support** - Customizable theme preferences
- **Gradient Animations** - Smooth hover effects and transitions
- **Tailwind CSS** - Utility-first CSS framework for consistent styling

## 🛠️ Tech Stack

### Frontend
- **React 18.2.0** - Modern React with hooks and functional components
- **Vite** - Lightning-fast build tool and development server
- **React Router Dom 6** - Client-side routing with role-based protection
- **Tailwind CSS 3** - Utility-first CSS framework
- **Axios** - HTTP client for API communication
- **Socket.io Client** - Real-time communication
- **React Beautiful DnD** - Drag and drop functionality

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database for data storage
- **Mongoose** - MongoDB object modeling
- **Socket.io** - Real-time bidirectional communication
- **JWT** - JSON Web Token for authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/NikhilPatil5720/Project_Management_Tool.git
   cd Project_Management_Tool
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=4000
   MONGODB_URI=mongodb://localhost:27017/Project_Management
   JWT_SECRET=your_jwt_secret_key_here
   ```

   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_API_BASE=http://localhost:4000
   ```

### 🏃 Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```

2. **Start Backend Server**
   ```bash
   cd backend
   npm start
   # or for development with auto-reload
   npm run dev
   ```

3. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Access the Application**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:4000`

## 📁 Project Structure

```
Project_Management_Tool/
├── backend/                    # Backend Node.js application
│   ├── src/
│   │   ├── controllers/       # Route controllers
│   │   ├── middleware/        # Authentication & authorization
│   │   ├── models/           # MongoDB schemas
│   │   ├── routes/           # API routes
│   │   ├── socket/           # Socket.io configuration
│   │   ├── config/           # Database configuration
│   │   └── index.js          # Server entry point
│   ├── cleanup-projects.js   # Utility script for data cleanup
│   └── package.json
│
├── frontend/                  # Frontend React application
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── pages/           # Page components
│   │   │   ├── Admin/       # Admin panel pages
│   │   │   └── auth/        # Authentication pages
│   │   ├── contexts/        # React contexts
│   │   ├── lib/            # API configuration
│   │   ├── utils/          # Utility functions
│   │   └── main.jsx        # Application entry point
│   ├── public/             # Static assets
│   └── package.json
│
├── fix-admin-role.js         # Admin role setup script
├── set-admin.js             # Admin user creation script
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Projects
- `GET /api/projects` - Get user projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `GET /api/projects/:id/members` - Get project members
- `POST /api/projects/:id/members` - Add project member
- `DELETE /api/projects/:id/members/:userId` - Remove project member

### Admin Routes
- `GET /api/projects/admin/all` - Get all projects (Admin only)
- `GET /api/projects/admin/analytics` - Get project analytics (Admin only)
- `DELETE /api/projects/admin/:id` - Delete project (Admin only)

### Tasks
- `GET /api/tasks/board/:boardId` - Get tasks for board
- `POST /api/tasks/board/:boardId` - Create new task
- `PUT /api/tasks/:id` - Update task
- `PUT /api/tasks/:id/move` - Move task between boards
- `DELETE /api/tasks/:id` - Delete task

### Comments
- `GET /api/tasks/:taskId/comments` - Get task comments
- `POST /api/tasks/:taskId/comments` - Add task comment



# example credentials : 
                        admin-admin@example.com 
                        pass:admin123
                        User: demo@gmail.com
                        pass : 1234567
### Snapshots

## User Dashboard
<img width="2825" height="1531" alt="UserDashboard" src="https://github.com/user-attachments/assets/b9d0540e-f30c-4420-888a-c7087e3d872a" />


## Profile
<img width="2879" height="1514" alt="Myprofile" src="https://github.com/user-attachments/assets/ce6d07ca-885b-4c17-bf52-fbda8a481fa0" />


## Boards
<img width="2856" height="1331" alt="Notify" src="https://github.com/user-attachments/assets/e3ede7b7-94f5-475a-9691-5206276e04ce" />


## Tasks
<img width="1613" height="1372" alt="Tasks" src="https://github.com/user-attachments/assets/436d6fb1-58b0-49f3-882a-7c413eeffaba" />


## Admin Dashboard
<img width="2879" height="1428" alt="admin dashboard" src="https://github.com/user-attachments/assets/23daccfd-7675-41c0-aae0-4b028a558a1a" />


## Admin Analysis  
<img width="2840" height="1502" alt="analytic overview" src="https://github.com/user-attachments/assets/8c51edff-ec15-4b50-9128-7204f9c1b397" />


## Admin All Projects
<img width="2825" height="1441" alt="allprojects" src="https://github.com/user-attachments/assets/6d7688e0-9c5a-496a-a4fc-8740b0d36a39" />


## User Management
<img width="2874" height="1384" alt="usermanagement" src="https://github.com/user-attachments/assets/3ece1634-04b5-4001-8616-7ff08dffcad5" />




## 👥 User Roles

### Admin
- Full system access
- User management (create, edit, delete users)
- Project oversight (view all projects)
- Team management
- System analytics

### Project Manager
- Create and manage projects
- Add/remove project members
- Full access to assigned projects
- Team collaboration features

### Member
- View assigned projects
- Create and manage tasks
- Collaborate through comments
- Update task status

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - bcrypt for secure password storage
- **Role-based Authorization** - Middleware for protecting routes
- **Input Validation** - Data validation on both client and server
- **CORS Protection** - Configured cross-origin resource sharing
- **Protected Routes** - Frontend route protection based on user roles

## 🌟 Key Features Walkthrough

### Glass-morphism UI
The application features a modern glass-morphism design with:
- Backdrop blur effects
- Semi-transparent elements
- Gradient backgrounds
- Smooth animations and transitions

### Real-time Collaboration
- Socket.io integration for instant updates
- Real-time task movements
- Live comment updates
- Activity notifications

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interface
- Adaptive layouts

## 🚀 Deployment

### Frontend Deployment
```bash
cd frontend
npm run build
# Deploy dist/ folder to your hosting service
```

### Backend Deployment
```bash
cd backend
# Set production environment variables
# Deploy to your Node.js hosting service
```

### Environment Variables for Production
```env
# Backend
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret

# Frontend
VITE_API_BASE=your_production_api_url
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- Socket.io for real-time communication
- MongoDB for the flexible database solution
- All contributors who helped improve this project

## 📞 Support

If you have any questions or need help, please:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

---

**Made with ❤️ by [Nikhil Patil](https://github.com/NikhilPatil5720)**
