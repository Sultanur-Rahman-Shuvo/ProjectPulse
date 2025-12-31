import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import ProtectedRoute from '../components/ProtectedRoute';
import api from '../utils/api';
import Link from 'next/link';

export default function EmployeeDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);
    
    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/dashboard/employee');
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

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'High':
                return 'bg-red-100 text-red-800';
            case 'Medium':
                return 'bg-yellow-100 text-yellow-800';
            case 'Low':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <ProtectedRoute allowedRoles={['employee']}>
            <Layout>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <h1 className="text-3xl font-bold text-gray-900 mb-8">Employee Dashboard</h1>

                        {/* stats grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-1">Assigned Projects</p>
                                <p className="text-3xl font-bold text-gray-900">{stats?.stats?.assignedProjectsCount || 0}</p>
                            </div>
                            <div className="bg-yellow-50 rounded-lg shadow p-6">
                                <p className="text-sm text-yellow-600 mb-1">Pending Check-ins</p>
                                <p className="text-3xl font-bold text-yellow-700">{stats?.stats?.pendingCheckInsCount || 0}</p>
                            </div>
                            <div className="bg-red-50 rounded-lg shadow p-6">
                                <p className="text-sm text-red-600 mb-1">Open Risks</p>
                                <p className="text-3xl font-bold text-red-700">{stats?.stats?.openRisksCount || 0}</p>
                            </div>
                        </div>

                        {/* pending check-ins */}
                        {stats?.pendingCheckIns && stats.pendingCheckIns.length > 0 && (
                            <div className="bg-white rounded-lg shadow mb-8">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">Pending Weekly Check-ins</h2>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-3">
                                        {stats.pendingCheckIns.map((item) => (
                                            <div key={item.projectId} className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                                                <span className="text-lg font-medium text-gray-900">{item.projectName}</span>
                                                <Link
                                                    href={`/projects/${item.projectId}/checkin`}
                                                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                                >
                                                    Submit Check-in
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
                                    <h2 className="text-xl font-semibold text-gray-900">Assigned Projects</h2>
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
                                                    <span className="text-gray-600">Client: {project.client?.name}</span>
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
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* open risks */}
                        {stats?.openRisks && stats.openRisks.length > 0 && (
                            <div className="bg-white rounded-lg shadow mb-8">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-xl font-semibold text-gray-900">Open Risks</h2>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-4">
                                        {stats.openRisks.map((risk) => (
                                            <div key={risk._id} className="border border-gray-200 rounded-lg p-4">
                                                <div className="flex items-start justify-between mb-2">
                                                    <div className="flex-1">
                                                        <div className="flex items-center mb-2">
                                                            <h3 className="text-lg font-semibold text-gray-900 mr-3">{risk.title}</h3>
                                                            <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(risk.severity)}`}>
                                                                {risk.severity}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-600 mb-2">Project: {risk.project?.name}</p>
                                                        <p className="text-sm text-gray-700"><strong>Mitigation:</strong> {risk.mitigationPlan}</p>
                                                    </div>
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
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Assigned</h3>
                                <p className="text-gray-600">You haven't been assigned to any projects yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    );
}
