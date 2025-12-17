import Navbar from "../components/Navbar/Navbar";
import { Outlet } from "react-router";

const MainLayout = () => {
  return (
    <div className="bg-[var(--background-color)] min-h-screen">
      <Navbar />
      <main className="container mx-auto px-4 pb-20">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
