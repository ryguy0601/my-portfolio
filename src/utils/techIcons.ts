// src/utils/techIcons.ts

export interface TechInfo {
  name: string;
  hasIcon: boolean;
  iconUrl: string;
  source?: 'simple-icons' | 'bootstrap-icons' | 'devicon' | 'data-uri';
}

/**
 * Maps technology names to icons:
 * - Prefix with "bi:" for Bootstrap Icons
 * - Prefix with "devicon:" for Devicon (uses monochrome -plain variants)
 * - Prefix with "si14:" for Simple Icons v14 (for icons added/renamed after v11)
 * - Standard slugs default to Simple Icons v11
 */
export const techIconMap: Record<string, string> = {
  // ==========================================
  // .NET, C# & Microsoft Ecosystem
  // ==========================================
  'c#': 'csharp',
  'csharp': 'csharp',
  'dotnet': 'dotnet',
  '.net': 'dotnet',
  '.net 6': 'dotnet',
  '.net core': 'dotnet',
  'dotnet core': 'dotnet',
  'asp.net': 'dotnet',
  'asp.net core': 'dotnet',
  'asp.net core 6 mvc': 'dotnet',
  'asp.net mvc': 'dotnet',
  'blazor': 'blazor',
  'signalr': 'bi:broadcast',
  'azure': 'microsoftazure',
  'microsoft azure': 'microsoftazure',
  'azure devops': 'azuredevops',
  'azure dev ops': 'azuredevops',
  'asure devops': 'azuredevops',
  'asure dev ops': 'azuredevops',
  'ado': 'azuredevops',
  'azure pipelines': 'azurepipelines',
  'powershell': 'powershell',
  'visual studio': 'visualstudio',
  'vs': 'visualstudio',
  'visual studio code': 'visualstudiocode',
  'vscode': 'visualstudiocode',
  'windows': 'windows',
  'active directory': 'windows',
  'active directory (ldap)': 'bi:diagram-3',
  'ldap': 'bi:diagram-3',
  'iis / windows server': 'bi:hdd-stack',
  'windows gdi print spooler': 'bi:printer',
  'dymo label printing': 'bi:tags',
  'epplus': 'bi:file-earmark-spreadsheet',
  'smtp / icalendar (.ics)': 'bi:envelope-at',

  // ==========================================
  // Enterprise & IT Service Management (ITSM)
  // ==========================================
  'servicenow': 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ffffff"><path d="M12 4.095c-3.957 0-7.234 2.871-7.859 6.647h3.313a4.707 4.707 0 0 1 4.546-3.414c2.617 0 4.738 2.122 4.738 4.739s-2.121 4.738-4.738 4.738a4.707 4.707 0 0 1-4.546-3.413H4.141C4.766 17.15 8.043 20.02 12 20.02c4.418 0 8-3.582 8-8.001 0-4.418-3.582-7.924-8-7.924M5.84 10.96a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94"/></svg>',
  'service now': 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ffffff"><path d="M12 4.095c-3.957 0-7.234 2.871-7.859 6.647h3.313a4.707 4.707 0 0 1 4.546-3.414c2.617 0 4.738 2.122 4.738 4.739s-2.121 4.738-4.738 4.738a4.707 4.707 0 0 1-4.546-3.413H4.141C4.766 17.15 8.043 20.02 12 20.02c4.418 0 8-3.582 8-8.001 0-4.418-3.582-7.924-8-7.924M5.84 10.96a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94"/></svg>',
  'snow': 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ffffff"><path d="M12 4.095c-3.957 0-7.234 2.871-7.859 6.647h3.313a4.707 4.707 0 0 1 4.546-3.414c2.617 0 4.738 2.122 4.738 4.739s-2.121 4.738-4.738 4.738a4.707 4.707 0 0 1-4.546-3.413H4.141C4.766 17.15 8.043 20.02 12 20.02c4.418 0 8-3.582 8-8.001 0-4.418-3.582-7.924-8-7.924M5.84 10.96a1.97 1.97 0 1 0 0 3.94 1.97 1.97 0 0 0 0-3.94"/></svg>',

  // ==========================================
  // Core Programming Languages
  // ==========================================
  'javascript': 'javascript',
  'js': 'javascript',
  'typescript': 'typescript',
  'ts': 'typescript',
  'python': 'python',
  'py': 'python',
  'beautiful soup': 'python',
  'beautifulsoup': 'python',
  'beautifulsoup4': 'python',
  'bs4': 'python',
  'java': 'devicon:java/java-plain',
  'c': 'c',
  'c++': 'cplusplus',
  'cpp': 'cplusplus',
  'go': 'go',
  'golang': 'go',
  'rust': 'rust',
  'php': 'php',
  'ruby': 'ruby',
  'swift': 'swift',
  'kotlin': 'kotlin',
  'dart': 'dart',
  'scala': 'scala',
  'r': 'r',
  'lua': 'lua',
  'perl': 'perl',
  'shell': 'gnubash',
  'bash': 'gnubash',
  'zsh': 'gnubash',

  // ==========================================
  // Web Markup, Styling & Preprocessors
  // ==========================================
  'html': 'html5',
  'html5': 'html5',
  'css': 'css3',
  'css3': 'css3',
  'sass': 'sass',
  'scss': 'sass',
  'less': 'less',
  'postcss': 'postcss',
  'bootstrap': 'bootstrap',
  'bootstrap 5': 'bootstrap',
  'tailwind': 'tailwindcss',
  'tailwindcss': 'tailwindcss',
  'tailwind css': 'tailwindcss',
  'daisyui': 'daisyui',
  'chakra ui': 'chakraui',
  'chakra': 'chakraui',
  'material ui': 'mui',
  'mui': 'mui',
  'shadcn': 'shadcnui',
  'shadcn/ui': 'shadcnui',
  'bulma': 'bulma',

  // ==========================================
  // Frontend Frameworks & Libraries
  // ==========================================
  'react': 'react',
  'react.js': 'react',
  'reactjs': 'react',
  'vue': 'vuedotjs',
  'vue.js': 'vuedotjs',
  'vuejs': 'vuedotjs',
  'angular': 'angular',
  'angularjs': 'angular',
  'svelte': 'svelte',
  'sveltekit': 'svelte',
  'astro': 'astro',
  'next.js': 'nextdotjs',
  'nextjs': 'nextdotjs',
  'next': 'nextdotjs',
  'nuxt': 'nuxtdotjs',
  'nuxt.js': 'nuxtdotjs',
  'nuxtjs': 'nuxtdotjs',
  'remix': 'remix',
  'gatsby': 'gatsby',
  'solid': 'solid',
  'solidjs': 'solid',
  'jquery': 'jquery',
  'redux': 'redux',
  'zustand': 'react',
  'htmx': 'htmx',
  'alpine': 'alpinedotjs',
  'alpine.js': 'alpinedotjs',

  // ==========================================
  // Backend Frameworks & Runtimes
  // ==========================================
  'node': 'nodedotjs',
  'node.js': 'nodedotjs',
  'nodejs': 'nodedotjs',
  'express': 'express',
  'express.js': 'express',
  'expressjs': 'express',
  'fastify': 'fastify',
  'nest': 'nestjs',
  'nestjs': 'nestjs',
  'deno': 'deno',
  'bun': 'bun',
  'django': 'django',
  'flask': 'flask',
  'fastapi': 'fastapi',
  'spring': 'spring',
  'spring boot': 'springboot',
  'laravel': 'laravel',
  'symfony': 'symfony',
  'codeigniter': 'codeigniter',
  'ruby on rails': 'rubyonrails',
  'rails': 'rubyonrails',
  'gin': 'gin',
  'fiber': 'go',
  'actix': 'rust',
  'axum': 'rust',

  // ==========================================
  // Databases, ORMs & Caching
  // ==========================================
  'sql': 'mysql',
  'mysql': 'mysql',
  'postgresql': 'postgresql',
  'postgres': 'postgresql',
  'sqlite': 'sqlite',
  'mongodb': 'mongodb',
  'mongo': 'mongodb',
  'redis': 'redis',
  'mariadb': 'mariadb',
  'oracle': 'oracle',
  'microsoft sql server': 'microsoftsqlserver',
  'mssql': 'microsoftsqlserver',
  'sql server': 'microsoftsqlserver',
  'supabase': 'supabase',
  'firebase': 'firebase',
  'prisma': 'prisma',
  'drizzle': 'drizzle',
  'entity framework': 'dotnet',
  'ef core': 'dotnet',
  'typeorm': 'si14:typeorm',
  'cassandra': 'apachecassandra',
  'couchdb': 'apachecouchdb',
  'neo4j': 'neo4j',
  'elasticsearch': 'elasticsearch',
  'meilisearch': 'meilisearch',
  'pocketbase': 'pocketbase',
  'appwrite': 'appwrite',

  // ==========================================
  // DevOps, Hosting, Cloud & Containers
  // ==========================================
  'git': 'git',
  'github': 'github',
  'gitlab': 'gitlab',
  'bitbucket': 'bitbucket',
  'docker': 'docker',
  'kubernetes': 'kubernetes',
  'k8s': 'kubernetes',
  'linux': 'linux',
  'ubuntu': 'ubuntu',
  'debian': 'debian',
  'arch': 'archlinux',
  'centos': 'centos',
  'redhat': 'redhat',
  'aws': 'amazonaws',
  'amazon web services': 'amazonaws',
  'gcp': 'googlecloud',
  'google cloud': 'googlecloud',
  'cloudflare': 'cloudflare',
  'cloudflare pages': 'cloudflarepages',
  'cloudflare workers': 'cloudflareworkers',
  'vercel': 'vercel',
  'netlify': 'netlify',
  'heroku': 'heroku',
  'digitalocean': 'digitalocean',
  'linode': 'si14:akamai',
  'render': 'render',
  'fly.io': 'si14:flydotio',
  'nginx': 'nginx',
  'apache': 'apache',
  'caddy': 'caddy',
  'terraform': 'terraform',
  'ansible': 'ansible',
  'jenkins': 'jenkins',
  'github actions': 'githubactions',

  // ==========================================
  // Package Managers & Build Tools
  // ==========================================
  'npm': 'npm',
  'yarn': 'yarn',
  'pnpm': 'pnpm',
  'vite': 'vite',
  'webpack': 'webpack',
  'esbuild': 'esbuild',
  'babel': 'babel',
  'rollup': 'rollupdotjs',
  'turborepo': 'turborepo',
  'nuget': 'nuget',
  'processing': 'processingfoundation',
  'hyprland': 'si14:hyprland',
  'wayland/hyprland': 'si14:hyprland',
  'quickshell': 'qt',
  'webassembly': 'webassembly',
  'wasm': 'webassembly',
  'recharts': 'react',
  'chart.js': 'chartdotjs',
  'chartjs': 'chartdotjs',
  'flatpickr': 'bi:calendar3',
  'pdf.js': 'bi:file-earmark-pdf',
  'qrcode.js': 'bi:qr-code',
  'html5-qrcode': 'bi:qr-code-scan',
  'qr code api': 'bi:qr-code',
  'lucide': 'si14:lucide',
  'totp': 'bi:shield-lock',
  '2fa': 'bi:shield-lock',
  'totp / 2fa': 'bi:shield-lock',
  'jwt': 'jsonwebtokens',
  'genetic algorithms': 'bi:cpu',
  'reinforcement learning': 'pytorch',
  'deep q-learning': 'pytorch',
  'ai': 'bi:cpu',
  'github copilot': 'githubcopilot',
  'copilot': 'githubcopilot',
  'antigravity': 'bi:rocket-takeoff',
  'batchfile': 'bi:terminal-fill',
  'dom manipulation': 'bi:braces',
  'gui': 'bi:window-desktop',
  'manifest v3': 'bi:puzzle',
  'procfile': 'bi:file-earmark-code',
  'visual regression': 'bi:eye',
  'webp api': 'bi:image',
  'composer': 'composer',
  'pip': 'pypi',
  'pypi': 'pypi',
  'cargo': 'rust',
  'gradle': 'gradle',
  'maven': 'apachemaven',

  // ==========================================
  // Testing & Quality Assurance
  // ==========================================
  'jest': 'jest',
  'vitest': 'vitest',
  'cypress': 'cypress',
  'playwright': 'playwright',
  'selenium': 'selenium',
  'mocha': 'mocha',
  'postman': 'postman',
  'insomnia': 'insomnia',
  'eslint': 'eslint',
  'prettier': 'prettier',
  'storybook': 'storybook',

  // ==========================================
  // AI, LLMs & Machine Learning
  // ==========================================
  'gemini': 'googlegemini',
  'google gemini': 'googlegemini',
  'gemini ai': 'googlegemini',
  'gemini api': 'googlegemini',
  'openai': 'openai',
  'chatgpt': 'openai',
  'gpt': 'openai',
  'anthropic': 'anthropic',
  'claude': 'anthropic',
  'ollama': 'si14:ollama',
  'ollama / lm studio': 'si14:ollama',
  'lm studio': 'si14:ollama',
  'huggingface': 'si14:huggingface',
  'hugging face': 'si14:huggingface',
  'pytorch': 'pytorch',
  'tensorflow': 'tensorflow',
  'keras': 'keras',
  'opencv': 'opencv',
  'pandas': 'pandas',
  'numpy': 'numpy',
  'scipy': 'scipy',
  'jupyter': 'jupyter',
  'langchain': 'si14:langchain',

  // ==========================================
  // Design, Collaboration & CMS
  // ==========================================
  'figma': 'figma',
  'canva': 'canva',
  'adobe photoshop': 'adobephotoshop',
  'photoshop': 'adobephotoshop',
  'adobe illustrator': 'adobeillustrator',
  'illustrator': 'adobeillustrator',
  'adobe xd': 'adobexd',
  'wordpress': 'wordpress',
  'strapi': 'strapi',
  'sanity': 'sanity',
  'jira': 'jira',
  'confluence': 'confluence',
  'trello': 'trello',
  'notion': 'notion',
  'slack': 'slack',
  'discord': 'discord',

  // ==========================================
  // Additional Project & System Technologies
  // ==========================================
  'qt': 'qt',
  'qml': 'qt',
  'wayland': 'wayland',
  'x11': 'linux',
  'tailscale': 'tailscale',
  'tokio': 'rust',
  'evdev': 'linux',
  'uinput': 'linux',
  'win32': 'windows',
  'win32 api': 'windows',
  'macos': 'macos',
  'ffmpeg': 'ffmpeg',
  'kvm': 'bi:display',
  'software-kvm': 'bi:display',
  'github pages': 'githubpages',
  'gh pages': 'githubpages',
  'chrome extension': 'googlechrome',
  'chrome extension api': 'googlechrome',
  'chrome': 'googlechrome',
  'websockets': 'socketdotio',
  'websocket': 'socketdotio',
  'socket.io': 'socketdotio',
  'canvas': 'html5',
  'html5 canvas': 'html5',
  'cava': 'bi:soundwave',
  'pillow': 'python',
  'pil': 'python',
  'pixelmatch': 'bi:layers-half',
  'tkinter': 'python',
  'pypdf': 'bi:file-earmark-pdf',
  'pypdf2': 'bi:file-earmark-pdf',
  'scrapy': 'bi:bug',
  'groq': 'bi:cpu-fill',

  // ==========================================
  // Bootstrap Icons (Abstract/System Concepts)
  // ==========================================
  'terminal': 'bi:terminal',
  'cli': 'bi:terminal',
  'console': 'bi:terminal',
  'database': 'bi:database',
  'db': 'bi:database',
  'server': 'bi:hdd-network',
  'servers': 'bi:hdd-stack',
  'api': 'bi:code-slash',
  'rest api': 'bi:code-slash',
  'graphql': 'graphql',
  'grpc': 'bi:arrow-left-right',
  'cloud': 'bi:cloud',
  'security': 'bi:shield-lock',
  'cybersecurity': 'bi:shield-check',
  'auth': 'bi:key',
  'authentication': 'bi:fingerprint',
  'network': 'bi:diagram-3',
  'networking': 'bi:router',
  'monitoring': 'bi:activity',
  'analytics': 'bi:graph-up-arrow',
  'testing': 'bi:check2-circle',
  'hardware': 'bi:cpu',
  'microservices': 'bi:boxes',
  'responsive': 'bi:phone-landscape',
  'mobile': 'bi:phone',
  'web': 'bi:globe',
  'search': 'bi:search',
  'storage': 'bi:archive',
  'performance': 'bi:speedometer2',
  'documentation': 'bi:journal-code'
};

/**
 * Resolves a technology string into an icon URL or fallback representation.
 * Always provides a symbol (falling back to a clean code/terminal icon if unmapped)
 * so every skill displays inside a uniform symbol box.
 */
export function getTechInfo(techName: string): TechInfo {
  const clean = techName.trim().toLowerCase();
  const versionStripped = clean.replace(/\s+v?\d+(?:\.\d+)*$/, '').trim();
  const primaryPart = clean.split('/')[0].trim();
  const entry =
    techIconMap[clean] ||
    techIconMap[versionStripped] ||
    techIconMap[primaryPart] ||
    'bi:code-square';

  // 1. Embedded Data URI
  if (entry.startsWith('data:')) {
    return {
      name: techName.trim(),
      hasIcon: true,
      source: 'data-uri',
      iconUrl: entry,
    };
  }

  // 2. Bootstrap Icons (`bi:<icon-name>`)
  if (entry.startsWith('bi:')) {
    const iconName = entry.replace('bi:', '');
    return {
      name: techName.trim(),
      hasIcon: true,
      source: 'bootstrap-icons',
      iconUrl: `https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/icons/${iconName}.svg`,
    };
  }

  // 3. Devicon (`devicon:<path>`)
  if (entry.startsWith('devicon:')) {
    const iconPath = entry.replace('devicon:', '');
    return {
      name: techName.trim(),
      hasIcon: true,
      source: 'devicon',
      iconUrl: `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${iconPath}.svg`,
    };
  }

  // 4. Simple Icons v14 (`si14:<slug>`)
  if (entry.startsWith('si14:')) {
    const slug = entry.slice(5);
    return {
      name: techName.trim(),
      hasIcon: true,
      source: 'simple-icons',
      iconUrl: `https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/${slug}.svg`,
    };
  }

  // 5. Simple Icons v11 (default)
  const slug = entry.replace('si:', '');
  return {
    name: techName.trim(),
    hasIcon: true,
    source: 'simple-icons',
    iconUrl: `https://cdn.jsdelivr.net/npm/simple-icons@v11/icons/${slug}.svg`,
  };
}

/**
 * Parses comma-separated tech stack strings into an array of TechInfo items.
 */
export function parseTechStack(techStack: string | null | undefined): TechInfo[] {
  if (!techStack) return [];
  return techStack
    .split(',')
    .map((tech) => tech.trim())
    .filter(Boolean)
    .map(getTechInfo);
}

/**
 * Quick helper returning hasIcon and url for any tech name.
 */
export function resolveIconUrl(name: string): { hasIcon: boolean; url: string } {
  const info = getTechInfo(name);
  return { hasIcon: info.hasIcon, url: info.iconUrl };
}

