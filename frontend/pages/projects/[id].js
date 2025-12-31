import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import ProtectedRoute from '../../components/ProtectedRoute';
import api from '../../utils/api';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function ProjectDetail() {
    const router = useRouter();
    const { id, tab } = router.query;
    const { user } = useAuth();
    const [project, setProject] = useState(null);
    const [activities, setActivities] = useState([]);
    const [checkIns, setCheckIns] = useState([]);
    const [feedback, setFeedback] = useState([]);
    const [risks, setRisks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        if (id) {
            fetchProjectData();
        }
    }, [id]);

    useEffect(() => {
        if (tab) {
            setActiveTab(tab);
        }
    }, [tab]);

    const fetchProjectData = async () => {
        try {
            const [projectRes, activitiesRes, checkInsRes, feedbackRes, risksRes] = await Promise.all([
                api.get(`/projects/${id}`),
                api.get(`/activities/project/${id}`),
                api.get(`/checkins/project/${id}`),
                api.get(`/feedback/project/${id}`),
                api.get(`/risks/project/${id}`),
            ]);

            setProject(projectRes.data.project);
            setActivities(activitiesRes.data.activities);
            setCheckIns(checkInsRes.data.checkIns);
            setFeedback(feedbackRes.data.feedback);
            setRisks(risksRes.data.risks);
        } catch (error) {
            console.log('Error fetching project data:', error.message);
            if (error.response?.status === 403) {
                router.push('/projects');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading || !project) {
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
            case 'On Track': return 'bg-green-100 text-green-800';
            case 'At Risk': return 'bg-yellow-100 text-yellow-800';
            case 'Critical': return 'bg-red-100 text-red-800';
            case 'Completed': return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'High': return 'bg-red-100 text-red-800';
            case 'Medium': return 'bg-yellow-100 text-yellow-800';
            case 'Low': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <ProtectedRoute>
            <Layout>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    <div className="px-4 py-6 sm:px-0">
                        {/* header */}
                        <div className="mb-6">
                            <Link href="/projects" className="text-primary-600 hover:text-primary-700 mb-4 inline-block">
                                ← Back to Projects
                            </Link>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
                                    <p className="text-gray-600">{project.description}</p>
                                </div>
                                <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(project.status)}`}>
                                    {project.status}
                                </span>
                            </div>
                        </div>

                        {/* health score and key metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-2">Health Score</p>
                                <p className={`text-3xl font-bold ${project.healthScore >= 80 ? 'text-green-600' :
                                    project.healthScore >= 60 ? 'text-yellow-600' :
                                        'text-red-600'
                                    }`}>
                                    {project.healthScore}%
                                </p>
                                <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                                    <div
                                        className={`h-2 rounded-full ${project.healthScore >= 80 ? 'bg-green-600' :
                                            project.healthScore >= 60 ? 'bg-yellow-600' :
                                                'bg-red-600'
                                            }`}
                                        style={{ width: `${project.healthScore}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-2">Client</p>
                                <p className="text-lg font-semibold text-gray-900">{project.client?.name}</p>
                                <p className="text-sm text-gray-500">{project.client?.email}</p>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-2">Team Size</p>
                                <p className="text-3xl font-bold text-gray-900">{project.employees?.length}</p>
                            </div>
                            <div className="bg-white rounded-lg shadow p-6">
                                <p className="text-sm text-gray-600 mb-2">Timeline</p>
                                <p className="text-sm text-gray-900">
                                    {new Date(project.startDate).toLocaleDateString()} - <br />
                                    {new Date(project.endDate).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        {/* tabs */}
                        <div className="border-b border-gray-200 mb-6">
                            <nav className="-mb-px flex space-x-8">
                                {['overview', 'checkins', 'feedback', 'risks', 'timeline'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${activeTab === tab
                                            ? 'border-primary-500 text-primary-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                            }`}
                                    >
                                        {tab}
                                    </button>
                                ))}
                            </nav>
                        </div>


                        {/* tab content */}
                        {activeTab === 'overview' && (
                            <div className="space-y-6">
                                <div className="bg-white rounded-lg shadow p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Members</h3>
                                    <div className="space-y-2">
                                        {project.employees?.map((emp) => (
                                            <div key={emp._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                                                <span className="font-medium text-gray-900">{emp.name}</span>
                                                <span className="text-sm text-gray-600">{emp.email}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {user?.role === 'employee' && (
                                    <Link
                                        href={`/projects/${id}/checkin`}
                                        className="block w-full md:w-auto text-center px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                    >
                                        Submit Weekly Check-in
                                    </Link>
                                )}

                                {user?.role === 'client' && (
                                    <Link
                                        href={`/projects/${id}/feedback`}
                                        className="block w-full md:w-auto text-center px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                    >
                                        Submit Weekly Feedback
                                    </Link>
                                )}
                            </div>
                        )}

                        {activeTab === 'checkins' && (
                            <div className="bg-white rounded-lg shadow">
                                <div className="p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Check-ins</h3>
                                    {checkIns.length === 0 ? (
                                        <p className="text-gray-600">No check-ins submitted yet.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {checkIns.map((checkin) => (
                                                <div key={checkin._id} className="border border-gray-200 rounded-lg p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <p className="font-semibold text-gray-900">{checkin.employee?.name}</p>
                                                            <p className="text-sm text-gray-600">
                                                                {new Date(checkin.createdAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-sm text-gray-600">Confidence: {checkin.confidenceLevel}/5</p>
                                                            <p className="text-sm text-gray-600">Progress: {checkin.completionPercentage}%</p>
                                                        </div>
                                                    </div>
                                                    <p className="text-gray-700 mb-2"><strong>Progress:</strong> {checkin.progressSummary}</p>
                                                    {checkin.blockers && (
                                                        <p className="text-gray-700"><strong>Blockers:</strong> {checkin.blockers}</p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'feedback' && (
                            <div className="bg-white rounded-lg shadow">
                                <div className="p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Client Feedback</h3>
                                    {feedback.length === 0 ? (
                                        <p className="text-gray-600">No feedback submitted yet.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {feedback.map((fb) => (
                                                <div key={fb._id} className="border border-gray-200 rounded-lg p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <p className="font-semibold text-gray-900">{fb.client?.name}</p>
                                                            <p className="text-sm text-gray-600">
                                                                {new Date(fb.createdAt).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-sm text-gray-600">Satisfaction: {fb.satisfactionRating}/5</p>
                                                            <p className="text-sm text-gray-600">Communication: {fb.communicationRating}/5</p>
                                                            {fb.issueFlagged && (
                                                                <span className="inline-block mt-1 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                                                                    Issue Flagged
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {fb.comments && <p className="text-gray-700">{fb.comments}</p>}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'risks' && (
                            <div className="bg-white rounded-lg shadow">
                                <div className="p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-semibold text-gray-900">Risks</h3>
                                        {(user?.role === 'employee' || user?.role === 'admin') && (
                                            <Link
                                                href={`/projects/${id}/risk/new`}
                                                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm"
                                            >
                                                Add Risk
                                            </Link>
                                        )}
                                    </div>
                                    {risks.length === 0 ? (
                                        <p className="text-gray-600">No risks reported.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {risks.map((risk) => (
                                                <div key={risk._id} className="border border-gray-200 rounded-lg p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div className="flex-1">
                                                            <div className="flex items-center mb-2">
                                                                <h4 className="font-semibold text-gray-900 mr-3">{risk.title}</h4>
                                                                <span className={`px-2 py-1 text-xs rounded-full ${getSeverityColor(risk.severity)}`}>
                                                                    {risk.severity}
                                                                </span>
                                                                <span className={`ml-2 px-2 py-1 text-xs rounded-full ${risk.status === 'Open' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                                                                    }`}>
                                                                    {risk.status}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm text-gray-600 mb-2">
                                                                Reported by {risk.createdBy?.name} on {new Date(risk.createdAt).toLocaleDateString()}
                                                            </p>
                                                            <p className="text-gray-700"><strong>Mitigation Plan:</strong> {risk.mitigationPlan}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'timeline' && (
                            <div className="bg-white rounded-lg shadow">
                                <div className="p-6">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Timeline</h3>
                                    {activities.length === 0 ? (
                                        <p className="text-gray-600">No activities yet.</p>
                                    ) : (
                                        <div className="space-y-4">
                                            {activities.map((activity) => (
                                                <div key={activity._id} className="flex items-start space-x-3 pb-4 border-b border-gray-200 last:border-0">
                                                    <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-primary-600"></div>
                                                    <div className="flex-1">
                                                        <p className="text-gray-900">{activity.description}</p>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {activity.user?.name} • {new Date(activity.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </Layout>
        </ProtectedRoute>
    );
}
