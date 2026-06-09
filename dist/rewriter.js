export function rewriteReadme(content, result) {
    let rewritten = content.trim();
    const missingAudits = result.audits.filter(a => !a.passed);
    if (missingAudits.length === 0) {
        return rewritten; // Nothing to add!
    }
    // 1. Add Badges to top if missing
    const badgeAudit = result.audits.find(a => a.name === 'Status Badges');
    if (badgeAudit && !badgeAudit.passed) {
        const badgesMd = `[![npm version](https://img.shields.io/badge/npm-v1.0.0-blue.svg)](https://www.npmjs.com/)\n` +
            `[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)\n` +
            `[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)\n\n`;
        // Try to find the main header and insert after it, or put it at the very top
        const headerIndex = rewritten.indexOf('\n');
        if (rewritten.startsWith('# ') && headerIndex !== -1) {
            rewritten = rewritten.slice(0, headerIndex + 1) + badgesMd + rewritten.slice(headerIndex + 1);
        }
        else {
            rewritten = badgesMd + rewritten;
        }
    }
    // 2. Add description if too short
    const descAudit = result.audits.find(a => a.name === 'Descriptive Context');
    if (descAudit && !descAudit.passed) {
        const descTemplate = `\n\n## Description\n` +
            `Provide a brief, compelling introduction here describing what this project does, why it exists, and who it is for. (Tip: Write at least 150 characters to pass the check!)\n`;
        rewritten += descTemplate;
    }
    // 3. Add Installation if missing
    const installAudit = result.audits.find(a => a.name === 'Installation Steps');
    if (installAudit && !installAudit.passed) {
        const installTemplate = `\n\n## 📦 Installation\n` +
            `Install the package dependencies using your favorite package manager:\n\n` +
            `\`\`\`bash\n` +
            `npm install\n` +
            `\`\`\`\n`;
        rewritten += installTemplate;
    }
    // 4. Add Usage if missing
    const usageAudit = result.audits.find(a => a.name === 'Usage Examples');
    if (usageAudit && !usageAudit.passed) {
        const usageTemplate = `\n\n## 🚀 Usage\n` +
            `Here is a basic code example to get you started:\n\n` +
            `\`\`\`javascript\n` +
            `// Import the package\n` +
            `import myTool from './index.js';\n\n` +
            `// Call the service\n` +
            `myTool.run();\n` +
            `\`\`\`\n`;
        rewritten += usageTemplate;
    }
    // 5. Add Screenshots placeholder if missing
    const visualAudit = result.audits.find(a => a.name === 'Visuals & Screenshots');
    if (visualAudit && !visualAudit.passed) {
        const visualTemplate = `\n\n## 🖼️ Visual Demo\n` +
            `![Project Showcase](https://via.placeholder.com/800x400.png?text=Add+Project+Screenshot+or+Demo+GIF+Here)\n`;
        rewritten += visualTemplate;
    }
    // 6. Add Demo Link placeholder if missing
    const demoAudit = result.audits.find(a => a.name === 'Live Demo Link');
    if (demoAudit && !demoAudit.passed) {
        const demoTemplate = `\n\n## 🌐 Live Preview\n` +
            `You can check out the live working preview here: [Live Demo Link](https://example.com)\n`;
        rewritten += demoTemplate;
    }
    // 7. Add License if missing
    const licenseAudit = result.audits.find(a => a.name === 'License');
    if (licenseAudit && !licenseAudit.passed) {
        const licenseTemplate = `\n\n## 📄 License\n` +
            `This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.\n`;
        rewritten += licenseTemplate;
    }
    return rewritten;
}
