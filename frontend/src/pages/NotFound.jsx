import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="min-h-screen bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-gray-50 to-gray-100 flex items-center justify-center px-4">
    <div className="text-center">
      {/* Animated Sad Face / Icon */}
      <div className="relative mb-8 flex justify-center">
        <div className="animate-bounce-slow">
          <svg
            width="120"
            height="120"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-gray-300"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>

        {/* Sad Emoji Overlay */}
        <div className="absolute inset-0 flex items-center justify-center mt-4">
          <span className="text-5xl opacity-80 select-none">😟</span>
        </div>
      </div>

      <div className="relative">
        <p className="text-[12rem] font-black text-primary-600/5 absolute -top-32 left-1/2 -translate-x-1/2 select-none z-0">
          404
        </p>
        <p className="text-6xl font-black text-gray-900 mb-4 relative z-10">
          404
        </p>
      </div>

      <h1 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
        Lost in space?
      </h1>
      <p className="text-gray-500 mb-10 max-w-md mx-auto font-medium leading-relaxed">
        The page you're looking for has vanished into the digital void. Don't
        worry, it happens to the best of us.
      </p>

      <Link
        to="/"
        className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 px-8 rounded-2xl shadow-lg shadow-primary-200 transition-all active:scale-95 group"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 group-hover:-translate-x-1 transition-transform"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Take Me Home
      </Link>
    </div>

    <style
      dangerouslySetInnerHTML={{
        __html: `
      @keyframes bounce-slow {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-15px); }
      }
      .animate-bounce-slow {
        animation: bounce-slow 3s ease-in-out infinite;
      }
    `,
      }}
    />
  </div>
);

export default NotFound;
