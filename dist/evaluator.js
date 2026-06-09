export function evaluateReadme(content) {
    const audits = [
        {
            name: 'Installation Steps',
            passed: false,
            scoreAwarded: 0,
            maxScore: 20,
            tip: 'Add a clear "Installation" section explaining how to download dependencies.',
            roast: 'No installation guide? Do you expect developers to compile this code using telepathy?'
        },
        {
            name: 'Usage Examples',
            passed: false,
            scoreAwarded: 0,
            maxScore: 20,
            tip: 'Provide a code example inside a fenced code block showing basic usage.',
            roast: 'Zero usage examples! It is like buying a lego set without instructions or box art.'
        },
        {
            name: 'Visuals & Screenshots',
            passed: false,
            scoreAwarded: 0,
            maxScore: 15,
            tip: 'Add a screenshot or animated GIF demo to showcase your tool visually.',
            roast: 'No screenshots or graphics. Text-only READMEs went out of fashion in 1992.'
        },
        {
            name: 'Status Badges',
            passed: false,
            scoreAwarded: 0,
            maxScore: 10,
            tip: 'Add shields.io status badges (npm, license, workflow) to look professional.',
            roast: 'Zero badges. How will we know if your build is failing or what package version we are on?'
        },
        {
            name: 'License',
            passed: false,
            scoreAwarded: 0,
            maxScore: 10,
            tip: 'Include a "License" section or reference (e.g. MIT, Apache-2.0).',
            roast: 'No license. Guess it is public domain? Or a copyright lawsuit waiting to happen.'
        },
        {
            name: 'Live Demo Link',
            passed: false,
            scoreAwarded: 0,
            maxScore: 10,
            tip: 'Provide a link to a live demo, website, or deployment.',
            roast: 'No live link or deployment. "Works on my machine" is not a valid hosting provider.'
        },
        {
            name: 'Descriptive Context',
            passed: false,
            scoreAwarded: 0,
            maxScore: 15,
            tip: 'Write a comprehensive introduction paragraph (at least 150 characters).',
            roast: 'This readme is shorter than a tweet. Tell us what your project actually does!'
        }
    ];
    const lower = content.toLowerCase();
    // 1. Installation
    if (/#+\s*(?:install|setup|get\s+started)/i.test(content) || lower.includes('npm install') || lower.includes('pip install') || lower.includes('go get')) {
        audits[0].passed = true;
        audits[0].scoreAwarded = audits[0].maxScore;
    }
    // 2. Usage Examples
    if (/```[a-z]*\n[\s\S]+?\n```/g.test(content) && (lower.includes('usage') || lower.includes('example') || lower.includes('run'))) {
        audits[1].passed = true;
        audits[1].scoreAwarded = audits[1].maxScore;
    }
    // 3. Visuals / Screenshots
    if (/!\[.*?\]\(.*?\)/g.test(content) || /<img/g.test(content)) {
        audits[2].passed = true;
        audits[2].scoreAwarded = audits[2].maxScore;
    }
    // 4. Status Badges
    if (/img\.shields\.io/g.test(content) || /badge\.svg/g.test(content)) {
        audits[3].passed = true;
        audits[3].scoreAwarded = audits[3].maxScore;
    }
    // 5. License
    if (/license/i.test(content) || /mit/i.test(content) || /apache/i.test(content)) {
        audits[4].passed = true;
        audits[4].scoreAwarded = audits[4].maxScore;
    }
    // 6. Live Demo
    if (/https?:\/\/[a-z0-9-.]+\.(?:vercel\.app|netlify\.app|pages\.dev|github\.io|herokuapp\.com)/i.test(content) || lower.includes('demo') || lower.includes('live preview')) {
        audits[5].passed = true;
        audits[5].scoreAwarded = audits[5].maxScore;
    }
    // 7. Descriptive Context
    const plainText = content.replace(/[#*`\-[\]()]/g, '').trim();
    if (plainText.length >= 150) {
        audits[6].passed = true;
        audits[6].scoreAwarded = audits[6].maxScore;
    }
    const score = audits.reduce((sum, item) => sum + item.scoreAwarded, 0);
    // Overall Roast Summary
    let overallRoast = '';
    if (score >= 90) {
        overallRoast = 'Ugh, fine. This README actually looks professional. You must be fun at parties.';
    }
    else if (score >= 70) {
        overallRoast = 'Not bad, but it has the structural integrity of a card tower. A few tweaks and it might pass as a real project.';
    }
    else if (score >= 45) {
        overallRoast = 'This README is crying out for help. It is missing major sections, has zero visuals, and reads like a shopping list.';
    }
    else {
        overallRoast = 'Call the developer police. This is not a README; it is a crime scene. Did you write this in 3 seconds?';
    }
    return {
        score,
        overallRoast,
        audits
    };
}
