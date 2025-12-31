import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../utils/api';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';

export default function ProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await api.get('/projects');
            setProjects(response.data.projects);
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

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

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            </Layout>
        );
    }

    return (
        <ProtectedRoute>
            <Layout>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
                            {user?.role === 'admin' && (
                                <Link
                                    href="/projects/new"
                                    className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                >
                                    Create New Project
                                </Link>
                            )}
                        </div>

                        {projects.length === 0 ? (
                            <div className="bg-white rounded-lg shadow p-12 text-center">
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Found</h3>
                                <p className="text-gray-600">
                                    {user?.role === 'admin'
                                        ? 'Create your first project to get started.'
                                        : 'You haven\'t been assigned to any projects yet.'}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {projects.map((project) => (
                                    <div key={project._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-4">
                                                <h2 className="text-xl font-semibold text-gray-900 flex-1">
                                                    {project.name}
                                                </h2>
                                                <span className={`px-3 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                                                    {project.status}
                                                </span>
                                            </div>

                                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                                {project.description}
                                            </p>

                                            {/* health score */}
                                            <div className="mb-4">
                                                <div className="flex items-center justify-between text-sm mb-1">
                                                    <span className="text-gray-600">Health Score</span>
                                                    <span className={`font-semibold ${project.healthScore >= 80 ? 'text-green-600' :
                                                            project.healthScore >= 60 ? 'text-yellow-600' :
                                                                'text-red-600'
                                                        }`}>
                                                        {project.healthScore}%
                                                    </span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full ${project.healthScore >= 80 ? 'bg-green-600' :
                                                                project.healthScore >= 60 ? 'bg-yellow-600' :
                                                                    'bg-red-600'
                                                            }`}
                                                        style={{ width: `${project.healthScore}%` }}
                                                    ></div>
                                                </div>
                                            </div>

                                            {/* project details */}
                                            <div className="space-y-2 text-sm text-gray-600 mb-4">
                                                <div className="flex items-center justify-between">
                                                    <span>Client:</span>
                                                    <span className="font-medium text-gray-900">{project.client?.name}</span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span>Team Size:</span>
                                                    <span className="font-medium text-gray-900">{project.employees?.length}</span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span>End Date:</span>
                                                    <span className="font-medium text-gray-900">
                                                        {new Date(project.endDate).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>

                                            <Link
                                                href={`/projects/${project._id}`}
                                                className="block w-full text-center px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                            >
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    );
}
