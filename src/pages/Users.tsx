import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { db, registerUser } from "@/lib/firebase";
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";
import { User, UserPlus, Pencil, Trash2, Shield, Users as UsersIcon } from "lucide-react";
import AdminRoute from "@/components/AdminRoute";

interface UserData {
  id: string;
  email: string;
  role: "admin" | "employee";
  createdAt: Date;
  lastLogin?: Date;
}

const inp = "w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] transition-all";
const FL = ({ id, label }: { id?: string; label: string }) => (
  <label htmlFor={id} className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">{label}</label>
);

const Users = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("employee");
  const { toast } = useToast();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const list: UserData[] = snap.docs.map((d) => {
          const data = d.data();
          return { id: d.id, email: data.email, role: data.role, createdAt: data.createdAt?.toDate() || new Date(), lastLogin: data.lastLogin?.toDate() };
        });
        setUsers(list);
      } catch (err) {
        console.error(err);
        toast({ title: "Error", description: "Failed to load users.", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [toast]);

  const resetForm = () => { setNewEmail(""); setNewPassword(""); setNewRole("employee"); setCurrentUser(null); setEditMode(false); };
  const handleOpenChange = (v: boolean) => { setOpen(v); if (!v) resetForm(); };

  const handleEditUser = (u: UserData) => {
    setCurrentUser(u); setNewEmail(u.email); setNewRole(u.role); setEditMode(true); setOpen(true);
  };

  const handleCreateUser = async () => {
    if (!newEmail || !newPassword) { toast({ title: "Missing Info", description: "Please fill all required fields.", variant: "destructive" }); return; }
    try {
      const cred = await registerUser(newEmail, newPassword);
      await setDoc(doc(db, "users", cred.user.uid), { email: newEmail, role: newRole, createdAt: new Date() });
      const newU = { id: cred.user.uid, email: newEmail, role: newRole as "admin" | "employee", createdAt: new Date() };
      setUsers([newU, ...users]);
      setOpen(false); resetForm();
      toast({ title: "User Created", description: "New user added successfully." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to create user.", variant: "destructive" });
    }
  };

  const handleUpdateUser = async () => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, "users", currentUser.id), { role: newRole });
      setUsers(users.map((u) => (u.id === currentUser.id ? { ...u, role: newRole as "admin" | "employee" } : u)));
      setOpen(false); resetForm();
      toast({ title: "User Updated", description: "User role updated successfully." });
    } catch {
      toast({ title: "Error", description: "Failed to update user.", variant: "destructive" });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteDoc(doc(db, "users", userId));
      setUsers(users.filter((u) => u.id !== userId));
      toast({ title: "User Deleted", description: "User removed successfully." });
    } catch {
      toast({ title: "Error", description: "Failed to delete user.", variant: "destructive" });
    }
  };

  const adminCount = users.filter((u) => u.role === "admin").length;
  const employeeCount = users.filter((u) => u.role === "employee").length;

  return (
    <AdminRoute>
      <DashboardLayout>
        <div className="space-y-6 p-1">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">User Management</h2>
              <p className="text-sm text-slate-500">Manage system users and their permissions.</p>
            </div>
            <Dialog open={open} onOpenChange={handleOpenChange}>
              <DialogTrigger asChild>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg shadow-sm transition-all whitespace-nowrap">
                  <UserPlus className="h-4 w-4" /> Add User
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[420px] rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold text-slate-900">{editMode ? "Edit User" : "Create New User"}</DialogTitle>
                  <DialogDescription className="text-sm text-slate-400">{editMode ? "Update user role and permissions." : "Add a new user to the system."}</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div>
                    <FL id="u-email" label="Email Address" />
                    <input id="u-email" type="email" className={inp} value={newEmail} onChange={(e) => setNewEmail(e.target.value)} disabled={editMode} />
                  </div>
                  {!editMode && (
                    <div>
                      <FL id="u-pw" label="Password" />
                      <input id="u-pw" type="password" className={inp} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    </div>
                  )}
                  <div>
                    <FL label="Role" />
                    <Select value={newRole} onValueChange={setNewRole}>
                      <SelectTrigger className="bg-slate-50 border-slate-200 focus:ring-2 focus:ring-[#006194]/20 focus:border-[#006194] text-sm">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="employee">Employee</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter className="gap-2 mt-2">
                  <button onClick={() => handleOpenChange(false)} className="px-4 py-2 text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-lg transition-all">Cancel</button>
                  <button onClick={editMode ? handleUpdateUser : handleCreateUser} className="px-5 py-2 bg-[#006194] hover:bg-[#005280] text-white text-sm font-semibold rounded-lg transition-all shadow-sm">
                    {editMode ? "Save Changes" : "Create User"}
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stat chips */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-[#006194]/10 flex items-center justify-center"><UsersIcon className="h-3.5 w-3.5 text-[#006194]" /></div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Users</p>
                <p className="text-sm font-extrabold text-slate-900">{users.length}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center"><Shield className="h-3.5 w-3.5 text-violet-600" /></div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Admins</p>
                <p className="text-sm font-extrabold text-violet-700">{adminCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center"><User className="h-3.5 w-3.5 text-emerald-600" /></div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Employees</p>
                <p className="text-sm font-extrabold text-emerald-700">{employeeCount}</p>
              </div>
            </div>
          </div>

          {/* Table card */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="hidden md:grid grid-cols-3 gap-2 px-5 py-3 border-b border-slate-100 bg-slate-50">
              {["Email", "Role", "Actions"].map((h, i) => (
                <p key={i} className={`text-[10px] font-bold text-slate-400 uppercase tracking-wider ${i === 2 ? "text-right" : ""}`}>{h}</p>
              ))}
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-16">
                <div className="animate-spin rounded-full h-7 w-7 border-t-2 border-b-2 border-[#006194]" />
              </div>
            ) : users.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <User className="h-10 w-10 mb-3 opacity-30" />
                <p className="font-semibold text-sm">No users found</p>
                <p className="text-xs mt-1">Add your first user to get started.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {users.map((u) => (
                  <div key={u.id}>
                    {/* ── Desktop row ── */}
                    <div className="hidden md:grid grid-cols-3 gap-2 px-5 py-3.5 items-center hover:bg-slate-50/60 transition-colors group">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#006194]/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] font-bold text-[#006194]">{u.email.charAt(0).toUpperCase()}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-900 truncate">{u.email}</p>
                      </div>
                      <div>
                        <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-full border ${u.role === "admin" ? "bg-violet-50 text-violet-700 border-violet-100" : "bg-slate-50 text-slate-600 border-slate-100"}`}>
                          {u.role === "admin" ? "Administrator" : "Employee"}
                        </span>
                      </div>
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleEditUser(u)} className="p-1.5 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all" title="Edit"><Pencil className="h-3.5 w-3.5" /></button>
                        <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all" title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>

                    {/* ── Mobile card ── */}
                    <div className="md:hidden px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-8 h-8 rounded-full bg-[#006194]/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-[#006194]">{u.email.charAt(0).toUpperCase()}</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{u.email}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={`inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded-full border ${u.role === "admin" ? "bg-violet-50 text-violet-700 border-violet-100" : "bg-slate-50 text-slate-600 border-slate-100"}`}>
                                {u.role === "admin" ? "Admin" : "Employee"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                          <button onClick={() => handleEditUser(u)} className="p-1.5 text-slate-400 hover:text-[#006194] hover:bg-[#006194]/5 rounded-md transition-all"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-all"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DashboardLayout>
    </AdminRoute>
  );
};

export default Users;
