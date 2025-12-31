import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../utils/api';
import Link from 'next/link';

export default function RisksIndex() {
    const [risks, setRisks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { 
        const fetchRisks = async () => {
            try {
                const res = await api.get('/risks/all');
                setRisks(res.data.risks || []);
            } catch (err) {
                console.error('Failed to load risks', err);
            } finally {
                setLoading(false);
            }
        };
        fetchRisks();
    }, []);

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
        <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        <div className="flex items-center justify-between mb-6">
                            <h1 className="text-3xl font-bold text-gray-900">All Risks</h1>
                            <Link href="/projects" className="text-primary-600 hover:text-primary-700">Back to Projects</Link>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center min-h-[200px]">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
                            </div>
                        ) : risks.length === 0 ? (
                            <p className="text-gray-600">No risks found.</p>
                        ) : (
                            <div className="space-y-4">
                                {risks.map((risk) => (
                                    <div key={risk._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 pr-4">
                                                <div className="flex items-center mb-2">
                                                    <h2 className="text-lg font-semibold text-gray-900 mr-3">{risk.title}</h2>
                                                    <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(risk.severity)}`}>
                                                        {risk.severity}
                                                    </span>
                                                    <span className={`ml-2 px-2 py-1 text-xs rounded-full ${risk.status === 'Open' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                                        {risk.status}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    Project: {risk.project?.name || 'N/A'} • Reported by {risk.createdBy?.name || 'Unknown'} • {new Date(risk.createdAt).toLocaleDateString()}
                                                </p>
                                                <p className="text-gray-700"><strong>Mitigation:</strong> {risk.mitigationPlan}</p>
                                            </div>
                                            {risk.project?._id && (
                                                <Link href={`/projects/${risk.project._id}?tab=risks`} className="text-primary-600 hover:text-primary-700 text-sm">View Project →</Link>
                                            )}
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
