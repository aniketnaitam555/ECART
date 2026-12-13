
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  Users,
  RefreshCw,
  Loader2,
  UserRound,
} from "lucide-react";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("accessToken");

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/user/admin/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUsers(res.data.users || []);
    } catch (error) {
      console.error("Users error:", error);
      toast.error("Unable to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-pink-600" size={35} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-5 sm:p-8">

      <div className="flex justify-between items-center mb-7">

        <div>
          <h1 className="text-2xl font-bold">Manage Users</h1>

          <p className="text-sm text-gray-500 mt-1">
            Total Registered Users: {users.length}
          </p>
        </div>

        <button
          onClick={fetchUsers}
          className="border rounded-lg px-3 py-2 flex items-center gap-2 hover:bg-gray-100"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-x-auto">

        <table className="w-full text-sm text-left">

          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Registered Date</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-t hover:bg-gray-50">

                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
                      <UserRound size={20} />
                    </div>

                    <span className="font-semibold">
                      {user.firstName || ""} {user.lastName || ""}
                    </span>

                  </div>
                </td>

                <td className="p-4">{user.email}</td>

                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    user.role === "admin"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-green-100 text-green-700"
                  }`}>
                    {user.role || "user"}
                  </span>
                </td>

                <td className="p-4">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("en-IN")
                    : "-"}
                </td>

              </tr>
            ))}
          </tbody>

        </table>

        {users.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Users size={35} className="mx-auto mb-2" />
            No registered users found
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminUsers;
