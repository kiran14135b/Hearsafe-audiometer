const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const filesToMove = [
    {
        from: 'components/layout/Header.tsx',
        to: 'components/health_worker/layout/HealthWorkerHeader.tsx',
        depthChange: 1, // goes from depth 2 to 3
        renameMap: { 'Header': 'HealthWorkerHeader' }
    },
    {
        from: 'components/layout/Sidebar.tsx',
        to: 'components/health_worker/layout/HealthWorkerSidebar.tsx',
        depthChange: 1,
        renameMap: { 'Sidebar': 'HealthWorkerSidebar' }
    },
    {
        from: 'components/layout/Layout.tsx',
        to: 'components/health_worker/layout/HealthWorkerLayout.tsx',
        depthChange: 1,
        renameMap: { 'Layout': 'HealthWorkerLayout', './Sidebar': './HealthWorkerSidebar', './Header': './HealthWorkerHeader' }
    },
    {
        from: 'pages/Dashboard.tsx',
        to: 'pages/health_worker/HealthWorkerDashboard.tsx',
        depthChange: 1, // depth 1 to 2
        renameMap: { 'Dashboard': 'HealthWorkerDashboard' }
    },
    {
        from: 'pages/Students.tsx',
        to: 'pages/health_worker/HealthWorkerStudents.tsx',
        depthChange: 1,
        renameMap: { 'Students': 'HealthWorkerStudents' }
    },
    {
        from: 'pages/Screenings.tsx',
        to: 'pages/health_worker/HealthWorkerScreenings.tsx',
        depthChange: 1,
        renameMap: { 'Screenings': 'HealthWorkerScreenings' }
    },
    {
        from: 'pages/Reports.tsx',
        to: 'pages/health_worker/HealthWorkerReports.tsx',
        depthChange: 1,
        renameMap: { 'Reports': 'HealthWorkerReports' }
    },
    {
        from: 'pages/Settings.tsx',
        to: 'pages/health_worker/HealthWorkerSettings.tsx',
        depthChange: 1,
        renameMap: { 'Settings': 'HealthWorkerSettings' }
    },
    {
        from: 'pages/Referrals.tsx',
        to: 'pages/health_worker/HealthWorkerReferrals.tsx',
        depthChange: 1,
        renameMap: { 'Referrals': 'HealthWorkerReferrals' }
    }
];

function adjustImports(content, depthChange) {
    return content.replace(/from\s+['"]([^'"]+)['"]/g, (match, importPath) => {
        if (importPath.startsWith('.')) {
            if (depthChange > 0) {
                // e.g. change ../ to ../../
                let newPath = importPath;
                for (let i = 0; i < depthChange; i++) {
                    if (newPath.startsWith('./') && newPath !== './') {
                        // depth + 1 for sibling: becomes ../
                        newPath = '../' + newPath.slice(2);
                    } else {
                        newPath = '../' + newPath;
                    }
                }
                return `from '${newPath}'`;
            }
        }
        return match;
    });
}

function processFile(fileInfo) {
    const fromPath = path.join(srcDir, fileInfo.from);
    const toPath = path.join(srcDir, fileInfo.to);

    if (!fs.existsSync(fromPath)) {
        console.log(`Skipping ${fromPath}, does not exist.`);
        return;
    }

    fs.mkdirSync(path.dirname(toPath), { recursive: true });

    let content = fs.readFileSync(fromPath, 'utf8');

    // Adjust depths for relative imports
    content = adjustImports(content, fileInfo.depthChange);

    // Apply rename map
    for (const [key, value] of Object.entries(fileInfo.renameMap)) {
        const regex = new RegExp(`\\b${key}\\b`, 'g');
        content = content.replace(regex, value);
        // Also replace direct string matches for relative file names if needed
        if (key.startsWith('./')) {
            content = content.split(key).join(value);
        }
    }

    fs.writeFileSync(toPath, content);
    fs.unlinkSync(fromPath);
    console.log(`Moved and updated: ${fileInfo.to}`);
}

filesToMove.forEach(processFile);

// Update App.tsx
const appTsxPath = path.join(srcDir, 'App.tsx');
let appTsxContent = fs.readFileSync(appTsxPath, 'utf8');

appTsxContent = appTsxContent.replace(/import Layout from '.\/components\/layout\/Layout'/g, "import HealthWorkerLayout from './components/health_worker/layout/HealthWorkerLayout'");
appTsxContent = appTsxContent.replace(/import Dashboard from '.\/pages\/Dashboard'/g, "import HealthWorkerDashboard from './pages/health_worker/HealthWorkerDashboard'");
appTsxContent = appTsxContent.replace(/import Students from '.\/pages\/Students'/g, "import HealthWorkerStudents from './pages/health_worker/HealthWorkerStudents'");
appTsxContent = appTsxContent.replace(/import Screenings from '.\/pages\/Screenings'/g, "import HealthWorkerScreenings from './pages/health_worker/HealthWorkerScreenings'");
appTsxContent = appTsxContent.replace(/import Reports from '.\/pages\/Reports'/g, "import HealthWorkerReports from './pages/health_worker/HealthWorkerReports'");
appTsxContent = appTsxContent.replace(/import Settings from '.\/pages\/Settings'/g, "import HealthWorkerSettings from './pages/health_worker/HealthWorkerSettings'");
appTsxContent = appTsxContent.replace(/import Referrals from '.\/pages\/Referrals'/g, "import HealthWorkerReferrals from './pages/health_worker/HealthWorkerReferrals'");

appTsxContent = appTsxContent.replace(/<Layout \/>/g, "<HealthWorkerLayout />");
appTsxContent = appTsxContent.replace(/<Dashboard \/>/g, "<HealthWorkerDashboard />");
appTsxContent = appTsxContent.replace(/<Students \/>/g, "<HealthWorkerStudents />");
appTsxContent = appTsxContent.replace(/<Screenings \/>/g, "<HealthWorkerScreenings />");
appTsxContent = appTsxContent.replace(/<Reports \/>/g, "<HealthWorkerReports />");
appTsxContent = appTsxContent.replace(/<Settings \/>/g, "<HealthWorkerSettings />");
appTsxContent = appTsxContent.replace(/<Referrals \/>/g, "<HealthWorkerReferrals />");

fs.writeFileSync(appTsxPath, appTsxContent);
console.log("Updated App.tsx");

console.log("Done refactoring.");
