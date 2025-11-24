import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UserForm from './UserForm';

const API_BASE = 'https://jsonplaceholder.typicode.com/users';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [editingUser, setEditingUser] = useState(null);
    const [error, setError] = useState(null);
    const limit = 5; // Số user/trang

    // Tải danh sách users với phân trang
    const fetchUsers = async (page = 1) => {
        try {
            setError(null);
            const response = await axios.get(`${API_BASE}?_page=${page}&_limit=${limit}`);
            setUsers(response.data);
            setFilteredUsers(response.data);
            // Tính total pages (API trả header X-Total-Count)
            const total = parseInt(response.headers['x-total-count'], 10);
            setTotalPages(Math.ceil(total / limit));
        } catch (err) {
            setError('Error fetching users: ' + (err.response?.data || err.message));
        }
    };

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage]);

    // Tìm kiếm client-side
    useEffect(() => {
        const filtered = users.filter(user =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredUsers(filtered);
    }, [searchTerm, users]);

    // Thêm user
    const addUser = async (user) => {
        try {
            const response = await axios.post(API_BASE, user);
            // Cập nhật UI thủ công: thêm vào danh sách hiện tại
            setUsers([response.data, ...users]);
            fetchUsers(currentPage); // Tải lại để đồng bộ (vì fake API)
        } catch (err) {
            setError('Error adding user: ' + (err.response?.data || err.message));
        }
    };

    // Sửa user
    const updateUser = async (user) => {
        try {
            const response = await axios.put(`${API_BASE}/${user.id}`, user);
            // Cập nhật UI thủ công
            const updatedUsers = users.map(u => (u.id === user.id ? response.data : u));
            setUsers(updatedUsers);
            setEditingUser(null);
        } catch (err) {
            setError('Error updating user: ' + (err.response?.data || err.message));
        }
    };

    // Xóa user
    const deleteUser = async (id) => {
        try {
            await axios.delete(`${API_BASE}/${id}`);
            // Cập nhật UI thủ công
            const remainingUsers = users.filter(u => u.id !== id);
            setUsers(remainingUsers);
            if (remainingUsers.length === 0 && currentPage > 1) {
                setCurrentPage(currentPage - 1);
            }
        } catch (err) {
            setError('Error deleting user: ' + (err.response?.data || err.message));
        }
    };

    // Chuyển trang
    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    return (
        <div>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <input
                type="text"
                placeholder="Search by name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredUsers.map(user => (
                        <tr key={user.id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.phone}</td>
                            <td>
                                <button onClick={() => setEditingUser(user)}>Edit</button>
                                <button onClick={() => deleteUser(user.id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div>
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>Prev</button>
                <span>Page {currentPage} of {totalPages}</span>
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>Next</button>
            </div>
            <UserForm
                onSubmit={editingUser ? updateUser : addUser}
                initialData={editingUser || { name: '', email: '', phone: '' }}
            />
        </div>
    );
};

export default UserList;