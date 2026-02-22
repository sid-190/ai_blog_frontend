import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-400 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">B</span>
            </div>
            <span className="text-white font-bold text-lg">AI Blog</span>
          </div>
          <p className="text-sm leading-relaxed">A modern blogging platform built with the MERN stack. Share your ideas with the world.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Navigation</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
            <li><Link to="/create" className="hover:text-white transition-colors">Write a Blog</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Tech Stack</h4>
          <ul className="space-y-2 text-sm">
            <li>MongoDB + Mongoose</li>
            <li>Express.js + Node.js</li>
            <li>React.js + Redux Toolkit</li>
            <li>Tailwind CSS</li>
          </ul>
        </div>
      </div>
      <div className="mt-8 pt-8 border-t border-gray-800 text-sm text-center">
        © {new Date().getFullYear()} AI Blog. Built with the MERN Stack.
      </div>
    </div>
  </footer>
);

export default Footer;
