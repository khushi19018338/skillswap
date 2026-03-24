import { Link } from 'react-router-dom';
import { Layers, Mail, Link as LinkIcon } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8 mb-12">
          
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4 group">
              <div className="bg-indigo-500 p-1.5 rounded-lg">
                <Layers className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">SkillSwap</span>
            </Link>
            <p className="text-slate-400 max-w-sm mb-6 leading-relaxed">
              A peer-to-peer skill exchange platform built for college students. Swap your talents without spending a dime.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-500 hover:text-indigo-400 transition-colors">
                <Mail className="h-5 w-5" />
              </a>
              <a href="#" className="text-slate-500 hover:text-blue-400 transition-colors">
                <LinkIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Platform</h3>
            <ul className="space-y-3">
              <li><Link to="/browse" className="text-slate-400 hover:text-white transition-colors text-sm">Browse Skills</Link></li>
              <li><Link to="/dashboard" className="text-slate-400 hover:text-white transition-colors text-sm">Dashboard</Link></li>
              <li><Link to="/how-it-works" className="text-slate-400 hover:text-white transition-colors text-sm">How it Works</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Help Center</a></li>
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Safety Guidelines</a></li>
              <li><a href="#" className="text-slate-400 hover:text-white transition-colors text-sm">Contact Us</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} SkillSwap by Khushi & Ath. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a href="#" className="text-slate-500 hover:text-white transition-colors text-sm">Privacy Policy</a>
            <a href="#" className="text-slate-500 hover:text-white transition-colors text-sm">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
