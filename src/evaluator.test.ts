import { describe, it, expect } from 'vitest';
import { evaluateReadme } from './evaluator.js';
import { rewriteReadme } from './rewriter.js';

describe('README Roast & Rewrite', () => {
  it('should grade a poor README very low and a complete README high', () => {
    const poorReadme = `# My project\nThis is a database connection tool.`;
    const poorResult = evaluateReadme(poorReadme);
    expect(poorResult.score).toBeLessThan(40);
    expect(poorResult.overallRoast).toContain('crime scene');

    const completeReadme = `# My Database Tool\n` +
      `[![npm](https://img.shields.io/badge/npm-v1.0.0-blue.svg)](https://www.npmjs.com/)\n\n` +
      `This is a high-performance database connection pool tool designed for node apps, allowing up to 100 concurrent queries with automated reconnect, connection timeout, and transaction verification mechanisms.\n\n` +
      `## Installation\n` +
      `\`\`\`bash\n` +
      `npm install my-db-pool\n` +
      `\`\`\`\n\n` +
      `## Usage\n` +
      `\`\`\`javascript\n` +
      `const pool = require('my-db-pool');\n` +
      `pool.connect();\n` +
      `\`\`\`\n\n` +
      `![Demo](https://example.com/demo.png)\n\n` +
      `## License\n` +
      `MIT License\n\n` +
      `Check the live demo here: https://mydbpool.vercel.app\n`;

    const goodResult = evaluateReadme(completeReadme);
    expect(goodResult.score).toBe(100);
    expect(goodResult.overallRoast).toContain('professional');
  });

  it('should inject missing sections when rewriting', () => {
    const poorReadme = `# Small project\nshort description`;
    const result = evaluateReadme(poorReadme);
    const rewritten = rewriteReadme(poorReadme, result);

    expect(rewritten).toContain('Installation');
    expect(rewritten).toContain('Usage');
    expect(rewritten).toContain('License');
    expect(rewritten).toContain('img.shields.io');
  });
});
