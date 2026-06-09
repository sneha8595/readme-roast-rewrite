#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import { evaluateReadme } from './evaluator.js';
import { rewriteReadme } from './rewriter.js';
const program = new Command();
program
    .name('readme-roast')
    .description('Roasts and rewrites repository README files to make them ready for GitHub/OSS.')
    .version('1.0.0')
    .argument('[file]', 'Path to the README file to analyze', 'README.md')
    .option('-r, --rewrite', 'Save the suggested rewritten version back to the file')
    .option('-g, --gui', 'Launch a beautiful interactive split-screen browser editor dashboard')
    .action(async (filePath, options) => {
    const absolutePath = path.resolve(filePath);
    if (!fs.existsSync(absolutePath)) {
        console.error(chalk.red(`Error: File does not exist: ${absolutePath}`));
        process.exit(1);
    }
    const spinner = ora('Reading README file...').start();
    try {
        const originalContent = fs.readFileSync(absolutePath, 'utf8');
        spinner.text = 'Evaluating quality metrics...';
        const result = evaluateReadme(originalContent);
        spinner.succeed('README evaluated successfully!');
        console.log('\n' + chalk.bold.cyan('========================================='));
        console.log(chalk.bold.cyan('        README ROASTER SCORECARD         '));
        console.log(chalk.bold.cyan('=========================================\n'));
        console.log(`- Quality Score: ${chalk.bold.underline(result.score + '/100')}`);
        let scoreColor = chalk.red;
        if (result.score >= 80)
            scoreColor = chalk.green;
        else if (result.score >= 50)
            scoreColor = chalk.yellow;
        console.log(`- Grade Status: ${scoreColor(result.score >= 80 ? 'EXCELLENT' : result.score >= 50 ? 'AVERAGE' : 'POOR')}`);
        console.log(`- Roast: "${chalk.italic.yellow(result.overallRoast)}"\n`);
        console.log(chalk.bold.cyan('Detailed Audits:'));
        result.audits.forEach(audit => {
            const statusIcon = audit.passed ? chalk.green('✓') : chalk.red('✗');
            console.log(`  ${statusIcon} ${audit.name} [${audit.scoreAwarded}/${audit.maxScore}]`);
            if (!audit.passed) {
                console.log(`     ${chalk.red('Roast:')} ${audit.roast}`);
                console.log(`     ${chalk.blue('Fix:')} ${audit.tip}`);
            }
        });
        const rewrittenContent = rewriteReadme(originalContent, result);
        if (options.rewrite) {
            fs.writeFileSync(absolutePath, rewrittenContent);
            console.log(chalk.green(`\n✓ Rewritten content saved directly to: ${absolutePath}`));
        }
        else if (!options.gui) {
            console.log(chalk.gray(`\n💡 Tip: Run with --rewrite to save changes, or --gui to launch the playground.`));
        }
        if (options.gui) {
            spinner.text = 'Generating split-screen playground GUI...';
            const html = generateGuiHtml(originalContent, rewrittenContent, result);
            const tempHtmlPath = path.join(process.cwd(), 'readme-roaster-playground.html');
            fs.writeFileSync(tempHtmlPath, html);
            spinner.succeed(`GUI dashboard generated: ${tempHtmlPath}`);
            const { default: openBrowser } = await import('open');
            await openBrowser(tempHtmlPath);
        }
    }
    catch (err) {
        spinner.fail('Error running evaluator.');
        console.error(chalk.red(err.message));
        process.exit(1);
    }
});
function generateGuiHtml(original, rewritten, result) {
    const scoreColor = result.score >= 80 ? '#10b981' : result.score >= 50 ? '#f59e0b' : '#ef4444';
    const auditsHtml = result.audits.map((a) => `
    <div class="audit-item ${a.passed ? 'passed' : 'failed'}">
      <div class="audit-header">
        <span class="audit-icon">${a.passed ? '✅' : '❌'}</span>
        <span class="audit-name">${a.name}</span>
        <span class="audit-score">[${a.scoreAwarded}/${a.maxScore}]</span>
      </div>
      ${!a.passed ? `
      <div class="audit-details">
        <div class="roast">🔥 <strong>Roast:</strong> ${a.roast}</div>
        <div class="fix">💡 <strong>Fix:</strong> ${a.tip}</div>
      </div>
      ` : ''}
    </div>
  `).join('');
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>README Roast & Rewrite Playground</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-dark: #0b0c10;
      --card-bg: rgba(22, 25, 37, 0.75);
      --border-color: rgba(255, 255, 255, 0.08);
      --text-main: #f3f4f6;
      --text-muted: #9ca3af;
      --primary: #8b5cf6;
      --score-color: ${scoreColor};
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      font-family: 'Inter', sans-serif;
      background: var(--bg-dark);
      color: var(--text-main);
      height: 100vh;
      overflow: hidden;
      display: flex;
    }
    
    #sidebar {
      width: 400px;
      background: var(--card-bg);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      height: 100%;
      box-shadow: 10px 0 30px rgba(0,0,0,0.5);
      z-index: 10;
    }
    
    .sidebar-header {
      padding: 2rem;
      border-bottom: 1px solid var(--border-color);
      text-align: center;
    }
    
    h1 {
      font-family: 'Outfit', sans-serif;
      font-size: 1.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, #fff 0%, #c084fc 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.25rem;
    }
    
    .subtitle {
      font-size: 0.85rem;
      color: var(--text-muted);
    }
    
    .sidebar-content {
      flex: 1;
      overflow-y: auto;
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    
    /* Gauge meter */
    .meter-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 1rem 0;
      background: rgba(255,255,255,0.01);
      border: 1px solid var(--border-color);
      border-radius: 12px;
    }
    
    .gauge {
      width: 140px;
      height: 140px;
      position: relative;
    }
    
    .gauge-circle {
      fill: none;
      stroke: rgba(255, 255, 255, 0.05);
      stroke-width: 10;
    }
    
    .gauge-value {
      fill: none;
      stroke: var(--score-color);
      stroke-width: 10;
      stroke-linecap: round;
      stroke-dasharray: 440;
      stroke-dashoffset: ${440 - (440 * result.score) / 100};
      transform: rotate(-90deg);
      transform-origin: 50% 50%;
      transition: stroke-dashoffset 1s ease-in-out;
    }
    
    .gauge-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
    }
    
    .gauge-score {
      font-family: 'Outfit', sans-serif;
      font-size: 2rem;
      font-weight: 700;
      line-height: 1;
    }
    
    .gauge-lbl {
      font-size: 0.7rem;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
    
    .roast-card {
      background: rgba(239, 68, 68, 0.04);
      border: 1px solid rgba(239, 68, 68, 0.15);
      border-radius: 8px;
      padding: 0.75rem 1rem;
      font-size: 0.85rem;
      font-style: italic;
      color: #fca5a5;
      text-align: center;
      margin-top: 0.75rem;
      width: 90%;
    }
    
    .audit-item {
      background: rgba(255,255,255,0.01);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      margin-bottom: 0.5rem;
      overflow: hidden;
    }
    
    .audit-header {
      padding: 0.75rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      font-weight: 500;
      background: rgba(255,255,255,0.02);
    }
    
    .audit-icon { margin-right: 0.5rem; }
    .audit-score { font-family: monospace; color: var(--text-muted); }
    
    .audit-details {
      padding: 0.75rem;
      border-top: 1px solid var(--border-color);
      font-size: 0.8rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .roast { color: #fca5a5; }
    .fix { color: #93c5fd; }
    
    /* Main Content Area */
    #main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    
    .content-header {
      height: 70px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 2rem;
    }
    
    .header-title {
      font-family: 'Outfit', sans-serif;
      font-size: 1.2rem;
      font-weight: 600;
    }
    
    .action-btn {
      background: var(--primary);
      color: white;
      border: none;
      padding: 0.5rem 1.25rem;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.85rem;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
      transition: all 0.2s;
    }
    
    .action-btn:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
    
    .split-pane {
      flex: 1;
      display: grid;
      grid-template-columns: 1fr 1fr;
      overflow: hidden;
    }
    
    .pane {
      height: 100%;
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--border-color);
    }
    
    .pane:last-child {
      border-right: none;
    }
    
    .pane-header {
      background: rgba(255,255,255,0.02);
      padding: 0.75rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-muted);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .pane-content {
      flex: 1;
      overflow: auto;
      padding: 1.5rem;
      font-family: monospace;
      font-size: 0.85rem;
      line-height: 1.5;
      background: #06070a;
      color: #cbd5e1;
      white-space: pre-wrap;
    }
    
    .copy-btn {
      background: rgba(255,255,255,0.05);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
    }
    .copy-btn:hover {
      background: rgba(255,255,255,0.1);
    }
  </style>
</head>
<body>
  <div id="sidebar">
    <div class="sidebar-header">
      <h1>README Roaster</h1>
      <div class="subtitle">Markdown compliance diagnostics</div>
    </div>
    
    <div class="sidebar-content">
      <div class="meter-container">
        <div class="gauge">
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle class="gauge-circle" cx="70" cy="70" r="65" />
            <circle class="gauge-value" cx="70" cy="70" r="65" />
          </svg>
          <div class="gauge-text">
            <div class="gauge-score">${result.score}</div>
            <div class="gauge-lbl">Score</div>
          </div>
        </div>
        <div class="roast-card">"${result.overallRoast}"</div>
      </div>
      
      <div>
        <div class="section-title">🔍 Audits Summary</div>
        <div class="audits-list">
          ${auditsHtml}
        </div>
      </div>
    </div>
  </div>
  
  <div id="main-content">
    <div class="content-header">
      <div class="header-title">Markdown Comparative Playground</div>
      <button class="action-btn" onclick="saveToReadme()">Apply Rewrite</button>
    </div>
    
    <div class="split-pane">
      <!-- Original Panel -->
      <div class="pane">
        <div class="pane-header">
          <span>ORIGINAL CONTENT</span>
          <button class="copy-btn" onclick="copyText('original-txt')">Copy</button>
        </div>
        <div id="original-txt" class="pane-content">${escapeHtml(original)}</div>
      </div>
      
      <!-- Rewritten Panel -->
      <div class="pane">
        <div class="pane-header">
          <span>SUGGESTED REWRITE (AUTO-PATCHED)</span>
          <button class="copy-btn" onclick="copyText('rewritten-txt')">Copy</button>
        </div>
        <div id="rewritten-txt" class="pane-content">${escapeHtml(rewritten)}</div>
      </div>
    </div>
  </div>

  <script>
    function copyText(id) {
      const text = document.getElementById(id).textContent;
      navigator.clipboard.writeText(text);
      alert('Content copied to clipboard!');
    }

    function saveToReadme() {
      alert('To write changes to disk, please run: \\n\\nreadme-roast --rewrite');
    }
  </script>
</body>
</html>
  `;
}
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
