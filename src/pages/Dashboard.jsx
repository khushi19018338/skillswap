import { Link, useNavigate } from 'react-router-dom';
import { Clock, Star, Edit3, MessageCircle, Calendar as CalendarIcon, Wallet, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [skills, setSkills] = useState([]);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Beginner', price_per_hour: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Safe defaults if user context is missing
  const displayName = user?.email ? user.email.split('@')[0] : "Ath Tripathi";
  const userInitials = user?.initials || "AT";
  const walletBalance = user?.wallet !== undefined ? user.wallet : 150;

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!user?.id) return alert("Please log in to add a skill");
    setIsSubmitting(true);
    try {
      const res = await axios.post('http://localhost:5000/api/skills', {
        user_id: user.id,
        name: newSkill.name,
        level: newSkill.level,
        type: 'offered',
        price_per_hour: parseFloat(newSkill.price_per_hour) || 0
      });
      setSkills(prev => [...prev, res.data]);
      setShowAddSkill(false);
      setNewSkill({ name: '', level: 'Beginner', price_per_hour: 0 });
    } catch(err) {
      console.error("Backend Error payload:", err.response?.data);
      const serverErr = err.response?.data?.error || err.message;
      alert(`Database Rejected Skill: ${serverErr}\n\n(Tip: If this says invalid syntax, your Login session was simulated because your password was too short or email was unconfirmed!)`);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const fetchUserDashboard = async () => {
      if (!user?.id) return;
      try {
        const [sessionsRes, skillsRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/sessions/user/${user.id}`).catch(() => ({ data: [] })),
          axios.get(`http://localhost:5000/api/skills/user/${user.id}`).catch(() => ({ data: [] }))
        ]);
        
        if (sessionsRes.data && sessionsRes.data.length > 0) {
          setSessions(sessionsRes.data);
        }
        if (skillsRes.data) {
          setSkills(skillsRes.data);
        }
      } catch (err) {
        console.warn("Backend unavailable for dashboard details.", err.message);
      }
    };
    fetchUserDashboard();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header Profile Summary */}
      <div className="bg-slate-800 rounded-3xl p-8 mb-8 border border-slate-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full pointer-events-none"></div>
        
        <div className="flex items-center gap-6 z-10 w-full md:w-auto">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-1">
            <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center overflow-hidden">
              <span className="text-3xl font-bold text-white uppercase">{userInitials}</span>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white mb-1 capitalize">{displayName}</h1>
            <p className="text-slate-400 flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-white font-medium">4.9</span> (12 reviews)
              <span className="mx-2 text-slate-600">•</span>
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <Wallet className="w-4 h-4" /> ${walletBalance} Earned
              </span>
            </p>
          </div>
        </div>
        
        <div className="z-10 flex gap-4 w-full md:w-auto">
          <button onClick={() => navigate('/edit-profile')} className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">
            <Edit3 className="w-4 h-4" /> Edit Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Skills & Stats */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Skills Offered */}
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 relative">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-white">Skills Offered</h2>
              <button onClick={() => setShowAddSkill(true)} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center gap-1"><Plus className="w-4 h-4"/> Add</button>
            </div>
            
            {showAddSkill && (
              <form onSubmit={handleAddSkill} className="mb-4 p-4 bg-slate-900 rounded-xl border border-indigo-500/30">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-white">New Skill</span>
                  <button type="button" onClick={() => setShowAddSkill(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
                <input required type="text" placeholder="Skill Name (e.g. React.js)" value={newSkill.name} onChange={e => setNewSkill({...newSkill, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white mb-2" />
                <div className="flex gap-2 mb-3">
                  <select value={newSkill.level} onChange={e => setNewSkill({...newSkill, level: e.target.value})} className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 text-sm text-slate-300">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                  <input type="number" placeholder="Price $" value={newSkill.price_per_hour} onChange={e => setNewSkill({...newSkill, price_per_hour: e.target.value})} className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white" />
                </div>
                <button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg py-2 text-sm font-medium transition-colors">
                  {isSubmitting ? 'Saving...' : 'Publish Skill'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {skills.filter(s => s.type === 'offered').map(skill => (
                <SkillBadge key={skill.id} name={skill.name} level={skill.level} price={skill.price_per_hour} />
              ))}
              {skills.filter(s => s.type === 'offered').length === 0 && (
                <p className="text-slate-400 text-sm">No skills added yet.</p>
              )}
            </div>
          </div>

          {/* Skills Wanted */}
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-white">Skills Wanted</h2>
              <button className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">Add</button>
            </div>
            <div className="space-y-3">
              <SkillBadge name="UI/UX Design" level="Beginner" color="purple" outline />
              <SkillBadge name="Figma" level="Intermediate" color="pink" outline />
            </div>
          </div>

        </div>

        {/* Right Column: Calendar & Activity */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Upcoming Sessions */}
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50">
            <h2 className="text-xl font-bold text-white mb-6">Upcoming Sessions</h2>
            
            <div className="space-y-4">
              
              {sessions.length > 0 ? (
                sessions.map(session => (
                  <div key={session.id} className="bg-slate-900/80 rounded-xl p-5 border border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-indigo-500/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
                        {(session.learner?.first_name?.[0] || 'L') + (session.learner?.last_name?.[0] || '')}
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-white font-medium text-lg">
                            Teaching {session.skills?.name} to {session.learner?.first_name || 'Learner'}
                          </h3>
                          {session.is_paid ? (
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Paid (${session.amount})</span>
                          ) : (
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">Swap</span>
                          )}
                        </div>
                        <p className="text-slate-400 text-sm flex items-center gap-4">
                          <span className="flex items-center gap-1.5"><CalendarIcon className="w-4 h-4" /> {new Date(session.scheduled_for).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {session.status}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => navigate('/messages')} className="flex-1 sm:flex-none p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors" title="Message">
                        <MessageCircle className="w-5 h-5 mx-auto" />
                      </button>
                      <button className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-lg shadow-indigo-500/20">
                        Join Link
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <>
                  {/* Fallback Static Session Card */}
                  <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-indigo-500/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-lg">
                        KK
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-white font-medium text-lg">Teaching React.js to Khushi</h3>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Paid ($25)</span>
                        </div>
                        <p className="text-slate-400 text-sm flex items-center gap-4">
                          <span className="flex items-center gap-1.5"><CalendarIcon className="w-4 h-4" /> Today</span>
                          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> 4:00 PM - 5:00 PM</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => navigate('/messages')} className="flex-1 sm:flex-none p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors" title="Message">
                        <MessageCircle className="w-5 h-5 mx-auto" />
                      </button>
                      <button className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-lg shadow-indigo-500/20">
                        Join Link
                      </button>
                    </div>
                  </div>

                  {/* Fallback Static Session Card 2 */}
                  <div className="bg-slate-900/80 rounded-xl p-5 border border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-indigo-500/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-lg">
                        JD
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-white font-medium text-lg">Learning UI/UX from John</h3>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">Swap</span>
                        </div>
                        <p className="text-slate-400 text-sm flex items-center gap-4">
                          <span className="flex items-center gap-1.5"><CalendarIcon className="w-4 h-4" /> Tomorrow</span>
                          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> 2:00 PM - 3:30 PM</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => navigate('/messages')} className="flex-1 sm:flex-none p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors" title="Message">
                        <MessageCircle className="w-5 h-5 mx-auto" />
                      </button>
                      <button className="flex-1 sm:flex-none bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg font-medium transition-colors text-sm border border-slate-600">
                        Reschedule
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
            
          </div>
          
        </div>
      </div>
    </div>
  );
};

const SkillBadge = ({ name, level, outline, price }) => {
  const bgClass = outline ? 'bg-transparent border border-slate-600' : 'bg-slate-900';
  
  return (
    <div className={`flex justify-between items-center ${bgClass} rounded-lg p-3`}>
      <span className="text-slate-200 font-medium">{name}</span>
      <div className="flex gap-2 items-center">
        {price ? (
          <span className="text-xs font-semibold px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            ${price}/hr
          </span>
        ) : (
          <span className="text-xs font-semibold px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            Swap
          </span>
        )}
        <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-800 text-slate-400">
          {level}
        </span>
      </div>
    </div>
  );
};

export default Dashboard;
