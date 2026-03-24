import { Link } from 'react-router-dom';
import { Sparkles, Users, Calendar, Award, ArrowRight } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Abstract Background Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-500/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800/50 border border-slate-700 mb-8 backdrop-blur-sm shadow-sm transition-transform hover:scale-105 cursor-default">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span className="text-sm font-medium text-slate-300">The first peer-to-peer skill exchange for students</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8 leading-[1.1]">
            Swap skills.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 drop-shadow-sm">
              Or get paid.
            </span>
          </h1>
          
          <p className="mt-6 text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Trade your talents with peers for free, or set an hourly rate to earn money from your expertise. Connect with your college community and grow together.
          </p>
          
          <div className="flex justify-center gap-4">
            <Link to="/signup" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3.5 rounded-full font-semibold transition-all shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5">
              Start Swapping <ArrowRight className="h-5 w-5" />
            </Link>
            <Link to="/browse" className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 px-8 py-3.5 rounded-full font-semibold transition-all hover:-translate-y-0.5">
              Explore Skills
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-900 border-y border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">How SkillSwap Works</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A seamless way to exchange knowledge, build your portfolio, and optionally monetize your talents.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Users className="h-8 w-8 text-blue-400" />}
              title="Find a Match"
              description="Discover peers who want to learn what you know, and can teach what you want to learn."
              delay="0"
            />
            <FeatureCard 
              icon={<Calendar className="h-8 w-8 text-indigo-400" />}
              title="Schedule a Session"
              description="Use our smart calendar matching to find the perfect time that works for both of you."
              delay="100"
            />
            <FeatureCard 
              icon={<Award className="h-8 w-8 text-purple-400" />}
              title="Learn & Review"
              description="Conduct your session, learn a new skill, and leave a review to build your reputation."
              delay="200"
            />
          </div>
        </div>
      </section>
      
      {/* Mini Showcase */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-12">Popular Skills Being Swapped Now</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {['React.js', 'Guitar', 'UI/UX Design', 'Spoken Spanish', 'Machine Learning', 'Public Speaking', 'Photoshop', 'Data Structures'].map((skill) => (
              <div key={skill} className="bg-slate-800/80 border border-slate-700 px-6 py-3 rounded-full text-slate-300 font-medium hover:border-indigo-500 hover:text-white transition-all cursor-pointer shadow-sm hover:shadow-indigo-500/20">
                {skill}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }) => (
  <div className="bg-slate-800/40 border border-slate-700/50 p-8 rounded-2xl backdrop-blur-sm hover:bg-slate-800 transition-colors group">
    <div className="bg-slate-900 w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{description}</p>
  </div>
);

export default Home;
