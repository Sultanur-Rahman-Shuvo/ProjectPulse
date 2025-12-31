import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import ProtectedRoute from '../../../components/ProtectedRoute';
import api from '../../../utils/api';

export default function SubmitCheckIn() {
    const router = useRouter();
    const { id } = router.query;
    const [project, setProject] = useState(null);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [formData, setFormData] = useState({
        progressSummary: '',
        blockers: '',
        confidenceLevel: 3,
        completionPercentage: 0,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id) {
            fetchProject();
            checkSubmission();
        }
    }, [id]);

    const fetchProject = async () => {
        try {
            const response = await api.get(`/projects/${id}`);
            setProject(response.data.project);
        } catch (error) {
            console.error('Error fetching project:', error);
        }
    };

    const checkSubmission = async () => {
        try {
            const response = await api.get(`/checkins/check/${id}`);
            setHasSubmitted(response.data.hasSubmitted);
        } catch (error) {
            console.error('Error checking submission:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/checkins', {
                projectId: id,
                ...formData,
            });
            router.push(`/projects/${id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit check-in');
        } finally {
            setLoading(false);
        }
    };

    if (hasSubmitted) {
        return (
            <ProtectedRoute allowedRoles={['employee']}>
                <Layout>
                    <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
                        <div className="px-4 py-6 sm:px-0">
                            <div className="bg-white rounded-lg shadow p-8 text-center">
                                <h2 className="text-2xl font-bold text-gray-900 mb-4">Check-in Already Submitted</h2>
                                <p className="text-gray-600 mb-6">You have already submitted your weekly check-in for this project.</p>
                                <button
                                    onClick={() => router.push(`/projects/${id}`)}
                                    className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                >
                                    Back to Project
                                </button>
                            </div>
                        </div>
                    </div>
                </Layout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute allowedRoles={['employee']}>
            <Layout>
                <div className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Submit Weekly Check-in</h1>
                        {project && <p className="text-gray-600 mb-8">{project.name}</p>}

                        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Progress Summary *
                                </label>
                                <textarea
                                    required
                                    rows={4}
                                    value={formData.progressSummary}
                                    onChange={(e) => setFormData({ ...formData, progressSummary: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="Describe what you accomplished this week..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Blockers / Challenges
                                </label>
                                <textarea
                                    rows={3}
                                    value={formData.blockers}
                                    onChange={(e) => setFormData({ ...formData, blockers: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                                    placeholder="Any obstacles or challenges you're facing..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Confidence Level: {formData.confidenceLevel}/5
                                </label>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    value={formData.confidenceLevel}
                                    onChange={(e) => setFormData({ ...formData, confidenceLevel: parseInt(e.target.value) })}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-xs text-gray-600 mt-1">
                                    <span>Low</span>
                                    <span>High</span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Completion Percentage: {formData.completionPercentage}%
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="5"
                                    value={formData.completionPercentage}
                                    onChange={(e) => setFormData({ ...formData, completionPercentage: parseInt(e.target.value) })}
                                    className="w-full"
                                />
                            </div>

                            <div className="flex space-x-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
                                >
                                    {loading ? 'Submitting...' : 'Submit Check-in'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => router.push(`/projects/${id}`)}
                                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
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
