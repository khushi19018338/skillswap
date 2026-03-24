import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Save, User, Camera, Shield, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const EditProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    bio: '',
    accept_payments: true
  });

  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [notifications, setNotifications] = useState({ email_alerts: true, sms_updates: false, marketing: false });

  useEffect(() => {
    if (user?.id) {
      axios.get(`http://localhost:5000/api/users/${user.id}`)
        .then(res => {
          if (res.data) setFormData(res.data);
        })
        .catch(err => console.error("Error fetching profile", err));
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (user?.id) {
        await axios.put(`http://localhost:5000/api/users/${user.id}`, formData);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Account Settings</h1>
        <p className="text-slate-400">Manage your profile, skills, and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Settings Sidebar */}
        <div className="md:col-span-1 space-y-1">
          <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'profile' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}>
            <User className="w-5 h-5" /> Public Profile
          </button>
          <button onClick={() => setActiveTab('security')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'security' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}>
            <Shield className="w-5 h-5" /> Security
          </button>
          <button onClick={() => setActiveTab('notifications')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'notifications' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}>
            <Bell className="w-5 h-5" /> Notifications
          </button>
        </div>

        {/* Settings Form */}
        <div className="md:col-span-3">
          <form onSubmit={handleSave} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-6 md:p-8 shadow-xl">
            
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="flex items-center gap-6 mb-8 border-b border-slate-700/50 pb-8">
                  <div className="relative group cursor-pointer">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-0.5">
                      <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center font-bold text-white text-2xl">
                        {user?.initials || 'ME'}
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-white font-medium mb-1">Profile Photo</h3>
                    <p className="text-sm text-slate-400 mb-3">JPG, GIF or PNG. Max size of 2MB.</p>
                    <button type="button" className="text-sm font-medium px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
                      Upload Photo
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">First Name</label>
                    <input type="text" value={formData.first_name || ''} onChange={(e) => setFormData({...formData, first_name: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Last Name</label>
                    <input type="text" value={formData.last_name || ''} onChange={(e) => setFormData({...formData, last_name: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Email Address (Read Only)</label>
                  <input type="email" value={user?.email || ''} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-slate-500 focus:outline-none transition-all cursor-not-allowed" disabled />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Bio</label>
                  <textarea rows="4" value={formData.bio || ''} onChange={(e) => setFormData({...formData, bio: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"></textarea>
                </div>

                <div className="p-5 bg-indigo-500/5 border border-indigo-500/20 rounded-xl space-y-4">
                  <h3 className="font-semibold text-white">Monetization Settings</h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-white mb-0.5">Accept Payments for Skills</p>
                      <p className="text-xs text-slate-400">Allow users to book you for an hourly rate instead of just free swaps.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={formData.accept_payments} onChange={(e) => setFormData({...formData, accept_payments: e.target.checked})} />
                      <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-6">Change Password</h2>
                <div className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Current Password</label>
                    <input type="password" value={passwords.current} onChange={(e) => setPasswords({...passwords, current: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">New Password</label>
                    <input type="password" value={passwords.new} onChange={(e) => setPasswords({...passwords, new: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Confirm New Password</label>
                    <input type="password" value={passwords.confirm} onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold text-white mb-6">Notification Preferences</h2>
                <div className="space-y-6">
                  {Object.entries({ email_alerts: 'Email Alerts for New Booking Requests', sms_updates: 'SMS Text Updates on Session Reminders', marketing: 'Marketing Emails & Platform News' }).map(([key, label]) => (
                    <div key={key} className="flex items-center justify-between border-b border-slate-700/50 pb-6 last:border-0 last:pb-0">
                      <p className="text-sm font-medium text-white">{label}</p>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={notifications[key]} onChange={(e) => setNotifications({...notifications, [key]: e.target.checked})} />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-none after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-6 mt-8 border-t border-slate-700/50 flex justify-end gap-3">
                <button type="button" onClick={() => navigate('/dashboard')} className="px-5 py-2.5 text-slate-300 hover:text-white font-medium hover:bg-slate-800 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 text-white font-medium rounded-xl transition-all shadow-lg shadow-indigo-500/25">
                  {loading ? 'Saving...' : <><Save className="w-4 h-4" /> Save Changes</>}
                </button>
              </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
