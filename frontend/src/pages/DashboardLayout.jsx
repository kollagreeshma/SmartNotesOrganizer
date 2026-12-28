import Sidebar from "./Sidebar";

function DashboardLayout({ activePage, setActivePage, children }) {
  return (
    <div className="app-container">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">{children}</main>
    </div>
  );
}

export default DashboardLayout;
