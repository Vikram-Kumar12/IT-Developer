import React, { useEffect, useState } from 'react';
import useAuth from '../../hooks/useAuth';

export default function Profile() {
  const { axios, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ contact: '', profileImage: '' });

  useEffect(() => {
    const load = async () => {
      try {
        // try to find employee by userId
        const res = await axios.get('/api/employees?search=' + encodeURIComponent(user?.email || ''));
        const emp = res.data.data.employees?.find(e => e.userId?.email === user?.email);
        setProfile(emp || null);
        if (emp) setForm({ contact: emp.contact || '', profileImage: emp.profileImage || '' });
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [axios, user]);

  const save = async () => {
    try {
      if (!profile) return alert('No profile');
      await axios.put(`/api/employees/${profile._id}`, form);
      alert('Updated');
      setEditing(false);
    } catch (err) {
      alert('Update failed');
    }
  };

  if (!profile) return <div>Loading profile...</div>;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">My Profile</h2>
      <div className="bg-white p-4 rounded shadow max-w-md">
        <div className="mb-4">
          <img src={profile.profileImage || '/placeholder.png'} alt="avatar" className="w-24 h-24 rounded-full object-cover" />
        </div>
        <div className="mb-2"><strong>Name:</strong> {profile.name}</div>
        <div className="mb-2"><strong>Email:</strong> {profile.userId?.email}</div>
        {!editing ? (
          <>
            <div className="mb-2"><strong>Contact:</strong> {profile.contact || '-'}</div>
            <div className="mb-2"><strong>Department:</strong> {profile.department || '-'}</div>
            <button className="mt-2 px-3 py-1 bg-indigo-600 text-white rounded" onClick={() => setEditing(true)}>Edit</button>
          </>
        ) : (
          <div>
            <label className="block mb-2">
              <span className="text-sm">Contact</span>
              <input className="mt-1 block w-full border-gray-300 rounded" value={form.contact} onChange={e => setForm({...form, contact: e.target.value})} />
            </label>
            <label className="block mb-2">
              <span className="text-sm">Profile Image URL</span>
              <input className="mt-1 block w-full border-gray-300 rounded" value={form.profileImage} onChange={e => setForm({...form, profileImage: e.target.value})} />
            </label>
            <div className="flex justify-end gap-2">
              <button className="px-3 py-1 bg-gray-200" onClick={() => setEditing(false)}>Cancel</button>
              <button className="px-3 py-1 bg-indigo-600 text-white" onClick={save}>Save</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
