import { Outlet } from "react-router-dom";
import { useState } from "react";
import Topbar from "./Topbar";
import StatsBar from "./StatsBar";

export default function Layout() {
  const [dark, setDark] = useState(false);

  return (
    <div className={dark ? "app dark" : "app"}>
      <Topbar dark={dark} setDark={setDark} />
      <StatsBar />
      <div className="content">
        <Outlet /> {/* ✅ THIS IS REQUIRED */}
      </div>
    </div>
  );
}
