import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../../components/Layout';
import ProtectedRoute from '../../../../components/ProtectedRoute';
import api from '../../../../utils/api';

export default function CreateRisk() {
    const router = useRouter();
    const { id } = router.query;
    const [project, setProject] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        severity: 'Medium',
        mitigationPlan: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            fetchProject();
        }
    }, [id]);

    const fetchProject = async () => {
        try {
            const response = await api.get(`/projects/${id}`);
            setProject(response.data.project);
        } catch (error) {
            console.log('Error fetching project:', error.message);
            if (error.response?.status === 403) {
                router.push('/projects');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/risks', {
                projectId: id,
                ...formData,
            });
            router.push(`/projects/${id}?tab=risks`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create risk');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ProtectedRoute allowedRoles={['employee', 'admin']}>
            <Layout>
                <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Report New Risk</h1>
                        {project && <p className="text-gray-600 mb-8">{project.name}</p>}

                        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Risk Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="Brief description of the risk..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Severity Level *
                                </label>
                                <select
                                    required
                                    value={formData.severity}
                                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="Low">Low - Minor impact, can be addressed later</option>
                                    <option value="Medium">Medium - Moderate impact, needs attention</option>
                                    <option value="High">High - Critical impact, immediate action required</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Mitigation Plan *
                                </label>
                                <textarea
                                    required
                                    rows={5}
                                    value={formData.mitigationPlan}
                                    onChange={(e) => setFormData({ ...formData, mitigationPlan: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="Describe how this risk can be mitigated or resolved..."
                                />
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Creating...' : 'Create Risk'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.push(`/projects/${id}`)}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    );
}
