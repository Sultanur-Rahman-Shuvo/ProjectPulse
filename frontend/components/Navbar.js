import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const router = useRouter();

    if (!user) return null;

    const getDashboardPath = () => {
        switch (user.role) {
            case 'admin':
                return '/admin';
            case 'employee':
                return '/employee';
            case 'client':
                return '/client';
            default:
                return '/';
        }
    };

    return (
        <nav className="bg-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link href={getDashboardPath()} className="flex items-center">
                            <span className="text-2xl font-bold text-primary-600">ProjectPulse</span>
                        </Link>
                        <div className="ml-10 flex items-baseline space-x-4">
                            <Link
                                href={getDashboardPath()}
                                className={`px-3 py-2 rounded-md text-sm font-medium ${router.pathname === getDashboardPath()
                                        ? 'bg-primary-100 text-primary-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                Dashboard
                            </Link>
                            <Link
                                href="/projects"
                                className={`px-3 py-2 rounded-md text-sm font-medium ${router.pathname.startsWith('/projects')
                                        ? 'bg-primary-100 text-primary-700'
                                        : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                Projects
                            </Link>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-sm">
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                        </div>
                        <button
                            onClick={logout}
                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
}
