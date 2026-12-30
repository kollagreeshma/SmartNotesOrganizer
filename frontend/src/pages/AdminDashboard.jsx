import { useEffect, useState, useRef } from "react";
import API_BASE_URL from "../services/api";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [error, setError] = useState("");

  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;

    hasFetched.current = true;

    const fetchAdminData = async () => {
      try {
        const currentUser = JSON.parse(localStorage.getItem("currentUser"));

        if (!currentUser || !currentUser.email) {
          throw new Error("Please log in again.");
        }

        const email = currentUser.email;

        const password = window.prompt("Enter your admin password:");

        if (!password) {
          setError("Admin password is required.");
          return;
        }

        const headers = {
          Authorization: "Basic " + btoa(`${email}:${password}`),
        };

        const usersResponse = await fetch(`${API_BASE_URL}/admin/users`, {
          headers,
        });

        if (!usersResponse.ok) {
          throw new Error("Admin authentication failed.");
        }

        const usersData = await usersResponse.json();
        setUsers(usersData);

        const statsResponse = await fetch(`${API_BASE_URL}/admin/stats`, {
          headers,
        });

        if (!statsResponse.ok) {
          throw new Error("Could not load admin statistics.");
        }

        const statsData = await statsResponse.json();
        setTotalUsers(statsData.totalUsers);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="admin-stats-card">
        <h3>Total Registered Users</h3>
        <h2>{totalUsers}</h2>
      </div>

      <h2>All Registered Users</h2>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminDashboard;
