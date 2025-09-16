import React, { useState, useEffect, useMemo } from 'react';
import { User } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const { getAllUsers } = useAuth();

    useEffect(() => {
        setUsers(getAllUsers());
    }, [getAllUsers]);
    
    const filteredUsers = useMemo(() => 
        users.filter(u => 
            u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.phone.includes(searchTerm)
        ), [users, searchTerm]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-6">User Management</h1>
            <div className="mb-4">
                 <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-lg px-4 py-2 text-white bg-brand-bg border border-brand-muted/30 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
                />
            </div>
            <div className="bg-brand-bg rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-900/50">
                            <tr>
                                <th className="p-4 font-semibold">Name</th>
                                <th className="p-4 font-semibold">Email</th>
                                <th className="p-4 font-semibold">Phone</th>
                                <th className="p-4 font-semibold">Role</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-surface">
                            {filteredUsers.map(user => (
                                <tr key={user.email} className="hover:bg-brand-surface/50">
                                    <td className="p-4 font-medium">{user.name}</td>
                                    <td className="p-4 text-brand-muted">{user.email}</td>
                                    <td className="p-4 text-brand-muted">{user.phone}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            user.role === 'admin' 
                                            ? 'bg-yellow-500/20 text-yellow-300' 
                                            : 'bg-blue-500/20 text-blue-300'
                                        }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 {filteredUsers.length === 0 && (
                    <p className="p-8 text-center text-brand-muted">
                        {users.length === 0 ? "No users have registered yet." : "No users match your search."}
                    </p>
                )}
            </div>
        </div>
    );
};

export default AdminUsers;
