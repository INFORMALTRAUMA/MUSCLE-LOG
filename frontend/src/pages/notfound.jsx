import { Link } from 'react-router-dom';
import Header from '../components/ui/header';
import Footer from '../components/ui/footer';
import { FaHome } from 'react-icons/fa';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-dark text-white p-4">
      <Header 
        title="404 Not Found" 
        subtitle="The page you're looking for doesn't exist"
      />

      <main className="flex-grow flex flex-col items-center justify-center">
        <div className="text-center">
          <h2 className="text-6xl font-bold text-primary mb-4">404</h2>
          <p className="text-xl mb-6">Oops! Page not found</p>
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-md"
          >
            <FaHome /> Return Home
          </Link>
        </div>
      </main>

      <Footer
        onProgressClick={() => console.log('Navigate to progress')}
        onLogoutClick={() => console.log('Logout user')}
      />
    </div>
  );
};

export default NotFoundPage;