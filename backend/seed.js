import 'dotenv/config.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Project from './models/Project.js';
import CheckIn from './models/CheckIn.js';
import Feedback from './models/Feedback.js';
import Risk from './models/Risk.js';
import Activity from './models/Activity.js';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected');
    } catch (error) {
        console.error('MongoDB Error:', error);
        process.exit(1);
    }
};

const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing data
        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Project.deleteMany({});
        await CheckIn.deleteMany({});
        await Feedback.deleteMany({});
        await Risk.deleteMany({});
        await Activity.deleteMany({});

        // Create users
        console.log('Creating users...');
        const hashedPassword = await bcrypt.hash('password123', 10);

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@projectpulse.com',
            password: hashedPassword,
            role: 'admin',
        });

        const employees = await User.insertMany([
            {
                name: 'John Developer',
                email: 'john@projectpulse.com',
                password: hashedPassword,
                role: 'employee',
            },
            {
                name: 'Sarah Engineer',
                email: 'sarah@projectpulse.com',
                password: hashedPassword,
                role: 'employee',
            },
            {
                name: 'Mike Coder',
                email: 'mike@projectpulse.com',
                password: hashedPassword,
                role: 'employee',
            },
        ]);

        const clients = await User.insertMany([
            {
                name: 'Tech Corp Client',
                email: 'client1@techcorp.com',
                password: hashedPassword,
                role: 'client',
            },
            {
                name: 'Digital Solutions Client',
                email: 'client2@digitalsolutions.com',
                password: hashedPassword,
                role: 'client',
            },
        ]);

        // Create projects
        console.log('Creating projects...');
        const now = new Date();
        const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const twoMonthsFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

        const project1 = await Project.create({
            name: 'E-Commerce Platform Redesign',
            description: 'Complete overhaul of the existing e-commerce platform with modern UI/UX and improved performance.',
            startDate: oneMonthAgo,
            endDate: twoMonthsFromNow,
            status: 'On Track',
            healthScore: 85,
            client: clients[0]._id,
            employees: [employees[0]._id, employees[1]._id],
            createdBy: admin._id,
        });

        const project2 = await Project.create({
            name: 'Mobile App Development',
            description: 'Native mobile application for iOS and Android with real-time synchronization.',
            startDate: oneMonthAgo,
            endDate: twoMonthsFromNow,
            status: 'At Risk',
            healthScore: 65,
            client: clients[1]._id,
            employees: [employees[1]._id, employees[2]._id],
            createdBy: admin._id,
        });

        const project3 = await Project.create({
            name: 'CRM System Integration',
            description: 'Integration of third-party CRM system with existing infrastructure.',
            startDate: oneMonthAgo,
            endDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
            status: 'On Track',
            healthScore: 90,
            client: clients[0]._id,
            employees: [employees[0]._id],
            createdBy: admin._id,
        });

        // Create activities for project creation
        await Activity.insertMany([
            {
                project: project1._id,
                user: admin._id,
                activityType: 'project-created',
                description: `Project "${project1.name}" was created`,
                createdAt: oneMonthAgo,
            },
            {
                project: project2._id,
                user: admin._id,
                activityType: 'project-created',
                description: `Project "${project2.name}" was created`,
                createdAt: oneMonthAgo,
            },
            {
                project: project3._id,
                user: admin._id,
                activityType: 'project-created',
                description: `Project "${project3.name}" was created`,
                createdAt: oneMonthAgo,
            },
        ]);

        // Create some check-ins
        console.log('Creating check-ins...');
        const getWeekStartDate = (weeksAgo = 0) => {
            const d = new Date(now.getTime() - weeksAgo * 7 * 24 * 60 * 60 * 1000);
            const day = d.getDay();
            const diff = d.getDate() - day + (day === 0 ? -6 : 1);
            const monday = new Date(d.setDate(diff));
            monday.setHours(0, 0, 0, 0);
            return monday;
        };

        const lastWeek = getWeekStartDate(1);
        const thisWeek = getWeekStartDate(0);

        await CheckIn.insertMany([
            {
                project: project1._id,
                employee: employees[0]._id,
                weekStartDate: lastWeek,
                progressSummary: 'Completed frontend redesign for product pages. Started working on checkout flow.',
                blockers: 'Waiting for API documentation from backend team.',
                confidenceLevel: 4,
                completionPercentage: 60,
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
            {
                project: project1._id,
                employee: employees[1]._id,
                weekStartDate: lastWeek,
                progressSummary: 'Implemented new payment gateway integration. Fixed bugs in cart functionality.',
                blockers: '',
                confidenceLevel: 5,
                completionPercentage: 65,
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
            {
                project: project2._id,
                employee: employees[1]._id,
                weekStartDate: lastWeek,
                progressSummary: 'Set up CI/CD pipeline. Working on authentication flow.',
                blockers: 'Performance issues on Android devices need investigation.',
                confidenceLevel: 3,
                completionPercentage: 40,
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
        ]);

        // Create activities for check-ins
        await Activity.insertMany([
            {
                project: project1._id,
                user: employees[0]._id,
                activityType: 'check-in',
                description: 'Weekly check-in submitted (Confidence: 4/5, Progress: 60%)',
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
            {
                project: project1._id,
                user: employees[1]._id,
                activityType: 'check-in',
                description: 'Weekly check-in submitted (Confidence: 5/5, Progress: 65%)',
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
            {
                project: project2._id,
                user: employees[1]._id,
                activityType: 'check-in',
                description: 'Weekly check-in submitted (Confidence: 3/5, Progress: 40%)',
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
        ]);

        // Create some feedback
        console.log('Creating feedback...');
        await Feedback.insertMany([
            {
                project: project1._id,
                client: clients[0]._id,
                weekStartDate: lastWeek,
                satisfactionRating: 5,
                communicationRating: 5,
                comments: 'Great progress! The new designs look amazing.',
                issueFlagged: false,
                createdAt: new Date(lastWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
            },
            {
                project: project2._id,
                client: clients[1]._id,
                weekStartDate: lastWeek,
                satisfactionRating: 3,
                communicationRating: 4,
                comments: 'Concerned about the performance issues. Need more frequent updates.',
                issueFlagged: true,
                createdAt: new Date(lastWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
            },
            {
                project: project3._id,
                client: clients[0]._id,
                weekStartDate: lastWeek,
                satisfactionRating: 5,
                communicationRating: 5,
                comments: 'Everything is going smoothly. Very satisfied with the progress.',
                issueFlagged: false,
                createdAt: new Date(lastWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
            },
        ]);

        // Create activities for feedback
        await Activity.insertMany([
            {
                project: project1._id,
                user: clients[0]._id,
                activityType: 'feedback',
                description: 'Client feedback submitted (Satisfaction: 5/5)',
                createdAt: new Date(lastWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
            },
            {
                project: project2._id,
                user: clients[1]._id,
                activityType: 'feedback',
                description: 'Client feedback submitted (Satisfaction: 3/5, Issue Flagged)',
                createdAt: new Date(lastWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
            },
            {
                project: project3._id,
                user: clients[0]._id,
                activityType: 'feedback',
                description: 'Client feedback submitted (Satisfaction: 5/5)',
                createdAt: new Date(lastWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
            },
        ]);

        // Create some risks
        console.log('Creating risks...');
        await Risk.insertMany([
            {
                project: project2._id,
                createdBy: employees[1]._id,
                title: 'Performance Issues on Android',
                severity: 'High',
                mitigationPlan: 'Conducting performance profiling and optimization. Planning to refactor heavy components.',
                status: 'Open',
                createdAt: new Date(lastWeek.getTime() + 4 * 24 * 60 * 60 * 1000),
            },
            {
                project: project1._id,
                createdBy: employees[0]._id,
                title: 'API Documentation Delay',
                severity: 'Medium',
                mitigationPlan: 'Working with backend team to prioritize documentation. Using mock data in the meantime.',
                status: 'Open',
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
            {
                project: project3._id,
                createdBy: employees[0]._id,
                title: 'Third-party API Rate Limiting',
                severity: 'Low',
                mitigationPlan: 'Implemented caching mechanism and optimized API calls.',
                status: 'Resolved',
                resolvedAt: new Date(lastWeek.getTime() + 5 * 24 * 60 * 60 * 1000),
                createdAt: new Date(lastWeek.getTime() + 1 * 24 * 60 * 60 * 1000),
            },
        ]);

        // Create activities for risks
        await Activity.insertMany([
            {
                project: project2._id,
                user: employees[1]._id,
                activityType: 'risk',
                description: 'High severity risk created: Performance Issues on Android',
                createdAt: new Date(lastWeek.getTime() + 4 * 24 * 60 * 60 * 1000),
            },
            {
                project: project1._id,
                user: employees[0]._id,
                activityType: 'risk',
                description: 'Medium severity risk created: API Documentation Delay',
                createdAt: new Date(lastWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
            },
            {
                project: project3._id,
                user: employees[0]._id,
                activityType: 'risk',
                description: 'Low severity risk created: Third-party API Rate Limiting',
                createdAt: new Date(lastWeek.getTime() + 1 * 24 * 60 * 60 * 1000),
            },
            {
                project: project3._id,
                user: employees[0]._id,
                activityType: 'risk',
                description: 'Risk "Third-party API Rate Limiting" marked as Resolved',
                createdAt: new Date(lastWeek.getTime() + 5 * 24 * 60 * 60 * 1000),
            },
        ]);

        console.log('\n✅ Database seeded successfully!\n');
        console.log('=== LOGIN CREDENTIALS ===\n');
        console.log('Admin:');
        console.log('  Email: admin@projectpulse.com');
        console.log('  Password: password123\n');
        console.log('Employees:');
        console.log('  Email: john@projectpulse.com');
        console.log('  Email: sarah@projectpulse.com');
        console.log('  Email: mike@projectpulse.com');
        console.log('  Password: password123\n');
        console.log('Clients:');
        console.log('  Email: client1@techcorp.com');
        console.log('  Email: client2@digitalsolutions.com');
        console.log('  Password: password123\n');
        console.log('========================\n');

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seedDatabase();
