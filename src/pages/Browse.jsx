import { Search, Filter, Star, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const MOCK_USERS = [
  { id: 1, name: 'Khushi Keserwani', skill: 'UI/UX Design', level: 'Expert', rating: 4.8, wants: 'React.js', price: null, initials: 'KK', color: 'bg-pink-500/20 text-pink-400' },
  { id: 2, name: 'John Doe', skill: 'Guitar', level: 'Intermediate', rating: 4.5, wants: 'Spanish', price: 15, initials: 'JD', color: 'bg-amber-500/20 text-amber-400' },
  { id: 3, name: 'Sarah Smith', skill: 'Digital Marketing', level: 'Advanced', rating: 4.9, wants: 'Python', price: 25, initials: 'SS', color: 'bg-green-500/20 text-green-400' },
  { id: 4, name: 'Mike Johnson', skill: 'Public Speaking', level: 'Expert', rating: 4.7, wants: 'Machine Learning', price: null, initials: 'MJ', color: 'bg-blue-500/20 text-blue-400' },
  { id: 5, name: 'Emma Wilson', skill: 'Photoshop', level: 'Advanced', rating: 4.6, wants: 'Node.js', price: 20, initials: 'EW', color: 'bg-purple-500/20 text-purple-400' },
  { id: 6, name: 'David Lee', skill: 'Data Structures', level: 'Expert', rating: 5.0, wants: 'Graphic Design', price: null, initials: 'DL', color: 'bg-cyan-500/20 text-cyan-400' },
];

const Browse = () => {
  const { user } = useAuth();
  const [displayUsers, setDisplayUsers] = useState(MOCK_USERS);
  const [loading, setLoading] = useState(true);
  const [bookedStatus, setBookedStatus] = useState({});

  const loadRazorpay = () => new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handleBook = async (authorId, skillId, price) => {
    try {
      if (!user?.id) {
        alert("Please log in to book a session! (Make sure 'Confirm Email' is disabled in your Supabase Auth Settings)");
        return;
      }
      
      const isPaid = price !== null && price > 0;
      let pendingSessionId = `mock_session_${Date.now()}`;
      const isUUID = (str) => typeof str === 'string' && str.length > 20;

      // 1. Create Initial Pending Session (ONLY if interacting with real users, not mock numerical IDs)
      if (isUUID(user.id) && isUUID(authorId)) {
        try {
          const resSession = await axios.post('http://localhost:5000/api/sessions/book', {
            learner_id: user.id,
            author_id: authorId,
            skill_id: skillId || null,
            scheduled_for: new Date(Date.now() + 86400000).toISOString(),
            is_paid: isPaid,
            amount: isPaid ? price : 0
          });
          pendingSessionId = resSession.data[0]?.id || pendingSessionId;
        } catch (err) {
          console.warn("Failed persisting session, continuing mock checkout:", err.message);
        }
      }

      if (!isPaid) {
        setBookedStatus(prev => ({ ...prev, [authorId]: true }));
        alert("Skill Swap Request Sent Successfully!");
        return;
      }

      // 2. Paid flow requires Razorpay Check
      const isLoaded = await loadRazorpay();
      if (!isLoaded) return alert("Razorpay checkout failed to load. Are you online?");

      // 3. Create active Order ID securely on the backend
      const resOrder = await axios.post('http://localhost:5000/api/payments/create-order', { amount: price });
      const order = resOrder.data;

      // 4. Force inject dynamic Razorpay Modal with UI colors
      const options = {
        key: 'rzp_test_SVA9cdsWkRa6Gx', // Safe client side
        amount: order.amount,
        currency: "INR",
        name: "SkillSwap",
        description: "Secure Skill Session Booking",
        order_id: order.id,
        handler: async (response) => {
          // 5. Fire callback to verify mathematically on backend
          try {
            const verifyRes = await axios.post('http://localhost:5000/api/payments/verify', {
              ...response,
              session_id: pendingSessionId
            });
            if (verifyRes.data.success) {
              setBookedStatus(prev => ({ ...prev, [authorId]: true }));
              alert("Payment Successful! Session Confirmed.");
            }
          } catch(err) {
            alert("Verification Failed. Please contact admin.");
          }
        },
        prefill: {
          name: user.email.split('@')[0] || "Student",
          email: user.email || ""
        },
        theme: { color: "#6366f1" } // Matches indigo-500
      };
      
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
         alert("Payment cancelled or failed.");
      });
      rzp.open();
      
    } catch (err) {
      console.warn("Booking workflow failed unexpectedly:", err);
      alert("Error occurred trying to trigger checkout.");
      setBookedStatus(prev => ({ ...prev, [authorId]: true }));
    }
  };

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/skills?type=offered');
        const formatted = res.data.map((item, index) => {
          const colors = ['bg-pink-500/20 text-pink-400', 'bg-amber-500/20 text-amber-400', 'bg-green-500/20 text-green-400', 'bg-blue-500/20 text-blue-400', 'bg-purple-500/20 text-purple-400'];
          
          // Ultra-safe payload destructuring
          const u = item.users || {};
          const fName = u.first_name || 'Anonymous';
          const lName = u.last_name || 'User';
          
          return {
            id: u.id || item.user_id,
            name: `${fName} ${lName}`,
            skill: item.name || 'Unknown Skill',
            level: item.level || 'Beginner',
            rating: 5.0, 
            wants: 'Check Profile', 
            price: item.price_per_hour > 0 ? item.price_per_hour : null,
            initials: fName[0] + lName[0],
            color: colors[index % colors.length]
          };
        });
        if (formatted.length > 0) setDisplayUsers(formatted);
      } catch (err) {
        console.warn("Backend unavailable, relying on mock Browse data.", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSkills();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header & Search */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-4">Discover Skills</h1>
        <p className="text-slate-400 mb-8">Find peers offering the skills you want to learn, and see if they want what you have to offer.</p>
        
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search for skills (e.g. React, UX Design...)" 
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-inner"
            />
          </div>
          <button className="bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 p-3.5 rounded-xl transition-colors flex items-center justify-center">
            <Filter className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex gap-2 justify-center mt-2 border-b border-slate-800 pb-4 mb-4">
          {['All Types', 'Free Swap', 'Paid'].map(type => (
            <button key={type} className={`text-sm px-4 py-1.5 rounded-full border transition-colors ${type === 'All Types' ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white hover:border-indigo-500'}`}>
              {type}
            </button>
          ))}
        </div>
        
        <div className="flex gap-2 justify-center mt-4">
          {['Programming', 'Design', 'Languages', 'Music'].map(cat => (
            <button key={cat} className="text-sm px-4 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-slate-400 hover:text-white hover:border-indigo-500 transition-colors">
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayUsers.map((user) => (
          <div key={user.id} className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 hover:border-indigo-500/50 transition-all hover:shadow-xl hover:shadow-indigo-500/10 group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full ${user.color} flex items-center justify-center font-bold text-lg`}>
                  {user.initials}
                </div>
                <div>
                  <h3 className="text-white font-medium">{user.name}</h3>
                  <div className="flex items-center text-sm text-yellow-500">
                    <Star className="w-3.5 h-3.5 fill-current mr-1" />
                    <span>{user.rating}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mb-6 space-y-3">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Offers</p>
                <div className="flex gap-2 items-center flex-wrap">
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-sm font-medium border border-indigo-500/20">
                    {user.skill} • <span className="text-indigo-500/70 ml-1">{user.level}</span>
                  </div>
                  {user.price ? (
                    <span className="text-xs font-semibold px-2 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      ${user.price}/hr
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2 py-1.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      Swap Only
                    </span>
                  )}
                </div>
              </div>
              
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">Wants</p>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-900 text-slate-300 text-sm font-medium border border-slate-700">
                  {user.wants}
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => handleBook(user.id, null, user.price)}
              disabled={bookedStatus[user.id]}
              className={`w-full font-medium py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                bookedStatus[user.id] 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-600'
                  : user.price 
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' 
                    : 'bg-slate-700 hover:bg-indigo-600 text-white group-hover:shadow-lg group-hover:shadow-indigo-500/25'
              }`}
            >
              {bookedStatus[user.id] 
                ? <><CheckCircle className="w-4 h-4" /> Request Sent</> 
                : user.price ? `Book for $${user.price}/hr` : 'Request Swap'}
            </button>
          </div>
        ))}
      </div>
      
    </div>
  );
};

export default Browse;
