import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        } else if (!loading && user && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
            
            // redirect to appropriate dashboard if role not allowed
            const dashboardPath = user.role === 'admin' ? '/admin' : user.role === 'employee' ? '/employee' : '/client';
            router.push(dashboardPath);
        }
    }, [user, loading, router, allowedRoles]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!user || (allowedRoles.length > 0 && !allowedRoles.includes(user.role))) {
        return null;
    }
    return <>{children}</>;
}
