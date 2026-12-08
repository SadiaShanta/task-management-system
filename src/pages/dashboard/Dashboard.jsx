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


