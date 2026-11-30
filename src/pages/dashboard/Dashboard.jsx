//Whatever dashboard child page React Router chooses, put it inside AppLayout

import { Outlet } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout.jsx";

function Dashboard() {
  return (
    <AppLayout>
      <Outlet />
      {/* Dashboard page-ta ekta common layout maintain kore. 
      User jokhon Overview, Users, Tasks ba Analytics-e click kore, 
      URL change hoy. React Router URL dekhe matching component select kore, ar Outlet oi component-ta AppLayout-er vitore show kore. */}
    </AppLayout>
  );
}

export default Dashboard;

// import { useAuth } from "../../hooks/useAuth.js";

// import AppLayout from "../../components/layout/AppLayout.jsx";
// import TaskManagement from "../../components/tasks/TaskManagement.jsx";
// import UserManagement from "../../components/users/UserManagement.jsx";
// import DashboardAnalytics from "../../components/dashboard/DashboardAnalytics.jsx";

// function Dashboard() {
//   const { profile } = useAuth();

//   const isSuperAdmin = profile?.role === "super_admin";
//   const isAdmin = profile?.role === "admin";
//   // const isUser = profile?.role === "user";

//   return (
//     <AppLayout>
//       <section id="dashboard">
//         <h1 className="mb-5 text-3xl font-semibold text-slate-800">
//           {isSuperAdmin
//             ? "Super Admin Dashboard"
//             : isAdmin
//             ? "Admin Dashboard"
//             : "User Dashboard"}
//         </h1>
//       </section>

//       {/* Only Super Admin can access analytics */}
//       {isSuperAdmin && (
//         <section id="analytics" className="mb-8">
//           <DashboardAnalytics />
//         </section>
//       )}

//       {/* All three roles can access task management */}
//       <section id="tasks" className="mb-8">
//         <TaskManagement />
//       </section>

//       {/* Only Super Admin and Admin can manage users */}
//       {(isSuperAdmin || isAdmin) && (
//         <section id="users" className="mb-8">
//           <UserManagement />
//         </section>
//       )}
//     </AppLayout>
//   );
// }

// export default Dashboard;
