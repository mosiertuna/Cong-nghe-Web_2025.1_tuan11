import React, { useState } from 'react';

const UserForm = ({ onSubmit, initialData }) => {
    const [formData, setFormData] = useState(initialData);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await onSubmit(formData);
        setFormData({ name: '', email: '', phone: '' }); // Reset form
    };

    return (
        <form onSubmit={handleSubmit}>
            <input name="name" value={formData.name} onChange={handleChange} placeholder="Name" required />
            <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" required />
            <input name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone" required />
            <button type="submit">{initialData.id ? 'Update' : 'Add'}</button>
        </form>
    );
};

export default UserForm;