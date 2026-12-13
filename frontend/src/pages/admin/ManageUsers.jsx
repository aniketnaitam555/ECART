
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Search,
  Users,
  ShieldCheck,
  UserCheck,
  UserX,
  Trash2,
  RefreshCw,
  Shield,
} from "lucide-react";
import { toast } from "sonner";

const API = `${import.meta.env.VITE_API_URL}/admin`;

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const token = localStorage.getItem("accessToken");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await axios.get(`${API}/users`, config);

      setUsers(response.data.users || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to fetch users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // SEARCH AND FILTER
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const fullName =
        `${user.firstName || ""} ${user.lastName || ""}`.toLowerCase();

      const matchesSearch =
        fullName.includes(search.toLowerCase()) ||
        (user.email || "").toLowerCase().includes(search.toLowerCase());

      const matchesRole =
        filterRole === "all" || user.role === filterRole;

      return matchesSearch && matchesRole;
    });
  }, [users, search, filterRole]);

  // UPDATE ROLE
  const handleRoleChange = async (userId, role) => {
    try {
      setActionId(userId);

      const response = await axios.put(
        `${API}/users/${userId}/role`,
        { role },
        config
      );

      toast.success(response.data.message);
      fetchUsers();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Role update failed"
      );
    } finally {
      setActionId(null);
    }
  };

  // BLOCK / UNBLOCK
  const handleBlock = async (userId, currentlyBlocked) => {
    const message = currentlyBlocked
      ? "Unblock this user?"
      : "Block this user?";

    if (!window.confirm(message)) return;

    try {
      setActionId(userId);

      const response = await axios.put(
        `${API}/users/${userId}/block`,
        {},
        config
      );

      toast.success(response.data.message);
      fetchUsers();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "User status update failed"
      );
    } finally {
      setActionId(null);
    }
  };

  // DELETE USER
  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      setActionId(userId);

      const response = await axios.delete(
        `${API}/users/${userId}`,
        config
      );

      toast.success(response.data.message);

      setUsers((prev) => prev.filter((user) => user._id !== userId));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "User deletion failed"
      );
    } finally {
      setActionId(null);
    }
  };

  const totalAdmins = users.filter(
    (user) => user.role === "admin"
  ).length;

  const totalBlocked = users.filter(
    (user) => user.isBlocked
  ).length;

  const totalActive = users.length - totalBlocked;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <main className="ml-64 min-h-screen p-5 md:p-8">
      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Manage Users
          </h1>
          <p className="mt-1 text-gray-500">
            Manage registered customers and admin accounts
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Users"
          value={users.length}
          icon={<Users />}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Administrators"
          value={totalAdmins}
          icon={<ShieldCheck />}
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Active Users"
          value={totalActive}
          icon={<UserCheck />}
          color="bg-green-100 text-green-600"
        />

        <StatCard
          title="Blocked Users"
          value={totalBlocked}
          icon={<UserX />}
          color="bg-red-100 text-red-600"
        />
      </div>

      {/* SEARCH AND FILTER */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm md:flex-row">

        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-3 text-gray-400"
            size={19}
          />

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border py-2.5 pl-10 pr-4 outline-none focus:border-green-500"
          />
        </div>

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="rounded-lg border px-4 py-2.5 outline-none focus:border-green-500"
        >
          <option value="all">All Roles</option>
          <option value="user">Users</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-xl bg-white shadow-sm">

        <div className="border-b p-5">
          <h2 className="text-lg font-semibold text-gray-800">
            Registered Users ({filteredUsers.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left">

              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user._id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">
                      <div className="font-semibold text-gray-800">
                        {user.firstName} {user.lastName}
                      </div>
                      <div className="text-xs text-gray-400">
                        ID: {user._id}
                      </div>
                    </td>

                    <td className="p-4 text-sm text-gray-600">
                      {user.email}
                    </td>

                    <td className="p-4">
                      <select
                        value={user.role || "user"}
                        disabled={actionId === user._id}
                        onChange={(e) =>
                          handleRoleChange(user._id, e.target.value)
                        }
                        className="rounded-md border px-2 py-1 text-sm"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.isBlocked
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {user.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>

                    <td className="p-4 text-sm text-gray-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "N/A"}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">

                        <button
                          title={user.isBlocked ? "Unblock user" : "Block user"}
                          disabled={actionId === user._id}
                          onClick={() =>
                            handleBlock(user._id, user.isBlocked)
                          }
                          className="rounded-md bg-orange-100 p-2 text-orange-700 hover:bg-orange-200 disabled:opacity-50"
                        >
                          {user.isBlocked ? (
                            <UserCheck size={17} />
                          ) : (
                            <UserX size={17} />
                          )}
                        </button>

                        <button
                          title="Delete user"
                          disabled={actionId === user._id}
                          onClick={() => handleDelete(user._id)}
                          className="rounded-md bg-red-100 p-2 text-red-600 hover:bg-red-200 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </div>
      </main>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
    <div className={`rounded-xl p-3 ${color}`}>
      {icon}
    </div>

    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className="text-2xl font-bold text-gray-800">{value}</h2>
    </div>
  </div>
);

export default ManageUsers;
