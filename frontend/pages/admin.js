import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import api from '../utils/api';
import Link from 'next/link';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/dashboard/admin');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching dashboard:', error);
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
        <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

                        
                        {/* stats grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-1">Total Projects</p>
                                <p className="text-3xl font-bold text-gray-900">{stats?.stats?.totalProjects || 0}</p>
                            </div>
                            <div className="bg-green-50 rounded-lg shadow p-6">
                                <p className="text-sm text-green-600 mb-1">On Track</p>
                                <p className="text-3xl font-bold text-green-700">{stats?.stats?.onTrackProjects || 0}</p>
                            </div>
                            <div className="bg-yellow-50 rounded-lg shadow p-6">
                                <p className="text-sm text-yellow-600 mb-1">At Risk</p>
                                <p className="text-3xl font-bold text-yellow-700">{stats?.stats?.atRiskProjects || 0}</p>
                            </div>
                            <div className="bg-red-50 rounded-lg shadow p-6">
                                <p className="text-sm text-red-600 mb-1">Critical</p>
                                <p className="text-3xl font-bold text-red-700">{stats?.stats?.criticalProjects || 0}</p>
                            </div>
                        </div>

                        {/* risk stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-1">Open Risks</p>
                                <p className="text-3xl font-bold text-gray-900">{stats?.stats?.openRisksCount || 0}</p>
                            </div>
                            <div className="bg-orange-50 rounded-lg shadow p-6">
                                <p className="text-sm text-orange-600 mb-1">High Severity Risks</p>
                                <p className="text-3xl font-bold text-orange-700">{stats?.stats?.highSeverityRisks || 0}</p>
                            </div>
                        </div>

                        {/* projects missing check-ins */}
                        {stats?.projectsMissingCheckIns && stats.projectsMissingCheckIns.length > 0 && (
                            <div className="bg-white rounded-lg shadow mb-8">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        Projects Missing Recent Check-ins
                                    </h2>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-3">
                                        {stats.projectsMissingCheckIns.map((project) => (
                                            <div key={project.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                                                <div>
                                                    <Link href={`/projects/${project.id}`} className="text-lg font-medium text-gray-900 hover:text-primary-600">
                                                        {project.name}
                                                    </Link>
                                                    <span className={`ml-3 px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                                                        {project.status}
                                                    </span>
                                                </div>
                                                <span className="text-sm text-red-600 font-medium">No check-ins in 7 days</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* high-risk projects */}
                        {stats?.highRiskProjects && stats.highRiskProjects.length > 0 && (
                            <div className="bg-white rounded-lg shadow mb-8">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">High-Risk Projects</h2>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-4">
                                        {stats.highRiskProjects.map((project) => (
                                            <div key={project._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-center justify-between mb-2">
                                                    <Link href={`/projects/${project._id}`} className="text-lg font-semibold text-gray-900 hover:text-primary-600">
                                                        {project.name}
                                                    </Link>
                                                    <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(project.status)}`}>
                                                        {project.status}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                                                        <span>Health Score: <strong className={project.healthScore >= 60 ? 'text-yellow-600' : 'text-red-600'}>{project.healthScore}%</strong></span>
                                                        <span>Client: {project.client?.name}</span>
                                                        <span>Employees: {project.employees?.length}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* quick actions */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Link
                                    href="/projects/new"
                                    className="block p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                                >
                                    <h3 className="font-semibold text-primary-700 mb-1">Create Project</h3>
                                    <p className="text-sm text-primary-600">Start a new project</p>
                                </Link>
                                <Link
                                    href="/projects"
                                    className="block p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                                >
                                    <h3 className="font-semibold text-green-700 mb-1">View All Projects</h3>
                                    <p className="text-sm text-green-600">Manage existing projects</p>
                                </Link>
                                <Link
                                    href="/risks"
                                    className="block p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors"
                                >
                                    <h3 className="font-semibold text-orange-700 mb-1">View Risks</h3>
                                    <p className="text-sm text-orange-600">Monitor project risks</p>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    );
}
