import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import api from '../utils/api';
import Link from 'next/link';

export default function ClientDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/dashboard/client');
            setStats(response.data);
        } catch (error) {
            console.log('Error fetching dashboard:', error.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            </Layout>
        );
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'On Track':
                return 'bg-green-100 text-green-800';
            case 'At Risk':
                return 'bg-yellow-100 text-yellow-800';
            case 'Critical':
                return 'bg-red-100 text-red-800';
            case 'Completed':
                return 'bg-blue-100 text-blue-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <ProtectedRoute allowedRoles={['client']}>
            <Layout>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <h1 className="text-3xl font-bold text-gray-900 mb-8">Client Dashboard</h1>

                        {/* stats grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-1">My Projects</p>
                                <p className="text-3xl font-bold text-gray-900">{stats?.stats?.assignedProjectsCount || 0}</p>
                            </div>
                            <div className="bg-yellow-50 rounded-lg shadow p-6">
                                <p className="text-sm text-yellow-600 mb-1">Pending Feedback</p>
                                <p className="text-3xl font-bold text-yellow-700">{stats?.stats?.pendingFeedbackCount || 0}</p>
                            </div>
                        </div>

                        {/* pending feedback */}
                        {stats?.pendingFeedback && stats.pendingFeedback.length > 0 && (
                            <div className="bg-white rounded-lg shadow mb-8">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">Pending Weekly Feedback</h2>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-3">
                                        {stats.pendingFeedback.map((item) => (
                                            <div key={item.projectId} className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                                                <span className="text-lg font-medium text-gray-900">{item.projectName}</span>
                                                <Link
                                                    href={`/projects/${item.projectId}/feedback`}
                                                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                                >
                                                    Submit Feedback
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* assigned projects */}
                        {stats?.assignedProjects && stats.assignedProjects.length > 0 && (
                            <div className="bg-white rounded-lg shadow mb-8">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">My Projects</h2>
                                </div>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {stats.assignedProjects.map((project) => (
                                            <div key={project._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-center justify-between mb-3">
                                                    <Link href={`/projects/${project._id}`} className="text-lg font-semibold text-gray-900 hover:text-primary-600">
                                                        {project.name}
                                                    </Link>
                                                    <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(project.status)}`}>
                                                        {project.status}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-3">{project.description}</p>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-600">Team: {project.employees?.length} employee(s)</span>
                                                    <div className="flex items-center">
                                                        <span className="text-gray-600 mr-2">Health:</span>
                                                        <span className={`font-semibold ${project.healthScore >= 80 ? 'text-green-600' :
                                                                project.healthScore >= 60 ? 'text-yellow-600' :
                                                                    'text-red-600'
                                                            }`}>
                                                            {project.healthScore}%
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="mt-3 flex gap-2">
                                                    <Link
                                                        href={`/projects/${project._id}`}
                                                        className="flex-1 text-center px-3 py-2 bg-primary-600 text-white text-sm rounded-md hover:bg-primary-700"
                                                    >
                                                        View Details
                                                    </Link>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* empty state */}
                        {stats?.assignedProjects && stats.assignedProjects.length === 0 && (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects</h3>
                                <p className="text-gray-600">You haven't been assigned to any projects yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    );
}
