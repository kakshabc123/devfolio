// Technology catalog used for evidence-based skill detection.
// Each entry lists the signals (GitHub languages, topics, and
// dependency-file package names) that count as evidence for that
// technology. Detection never relies on a single, weak signal type
// alone — see lib/skills/detect.ts for how these are scored.

export type TechCategory =
  | 'Languages'
  | 'Frameworks'
  | 'Databases'
  | 'AI / ML'
  | 'Developer Tools'
  | 'Cloud / Deployment'
  | 'Other';

export interface CatalogEntry {
  name: string;
  category: TechCategory;
  /** GitHub linguist language names that count as direct evidence */
  languages?: string[];
  /** GitHub repo topics that count as evidence */
  topics?: string[];
  /** package/dependency names (case-insensitive, matched against package.json,
   * requirements.txt, pyproject.toml, go.mod, pom.xml, Gemfile, etc.) */
  packages?: string[];
  /** filenames whose mere presence is strong evidence (e.g. Dockerfile) */
  files?: string[];
}

export const TECH_CATALOG: CatalogEntry[] = [
  // Languages
  { name: 'Python', category: 'Languages', languages: ['Python'] },
  { name: 'Java', category: 'Languages', languages: ['Java'] },
  { name: 'C', category: 'Languages', languages: ['C'] },
  { name: 'C++', category: 'Languages', languages: ['C++'] },
  { name: 'C#', category: 'Languages', languages: ['C#'] },
  { name: 'JavaScript', category: 'Languages', languages: ['JavaScript'] },
  { name: 'TypeScript', category: 'Languages', languages: ['TypeScript'] },
  { name: 'Dart', category: 'Languages', languages: ['Dart'] },
  { name: 'Go', category: 'Languages', languages: ['Go'] },
  { name: 'Rust', category: 'Languages', languages: ['Rust'] },
  { name: 'Ruby', category: 'Languages', languages: ['Ruby'] },
  { name: 'PHP', category: 'Languages', languages: ['PHP'] },
  { name: 'Kotlin', category: 'Languages', languages: ['Kotlin'] },
  { name: 'Swift', category: 'Languages', languages: ['Swift'] },
  { name: 'SQL', category: 'Languages', languages: ['SQL', 'PLpgSQL'] },
  { name: 'Shell', category: 'Languages', languages: ['Shell'] },
  { name: 'HTML', category: 'Languages', languages: ['HTML'] },
  { name: 'CSS', category: 'Languages', languages: ['CSS'] },

  // Frameworks
  { name: 'React', category: 'Frameworks', packages: ['react'], topics: ['react'] },
  { name: 'Next.js', category: 'Frameworks', packages: ['next'], topics: ['nextjs', 'next-js'] },
  { name: 'Vue', category: 'Frameworks', packages: ['vue'], topics: ['vue', 'vuejs'] },
  { name: 'Angular', category: 'Frameworks', packages: ['@angular/core'], topics: ['angular'] },
  { name: 'Svelte', category: 'Frameworks', packages: ['svelte'], topics: ['svelte'] },
  { name: 'Flutter', category: 'Frameworks', packages: ['flutter'], topics: ['flutter'] },
  { name: 'FastAPI', category: 'Frameworks', packages: ['fastapi'], topics: ['fastapi'] },
  { name: 'Django', category: 'Frameworks', packages: ['django'], topics: ['django'] },
  { name: 'Flask', category: 'Frameworks', packages: ['flask'], topics: ['flask'] },
  { name: 'Express', category: 'Frameworks', packages: ['express'], topics: ['express', 'expressjs'] },
  { name: 'NestJS', category: 'Frameworks', packages: ['@nestjs/core'], topics: ['nestjs'] },
  { name: 'Spring', category: 'Frameworks', packages: ['org.springframework'], topics: ['spring', 'spring-boot'] },
  { name: '.NET', category: 'Frameworks', packages: ['Microsoft.AspNetCore'], topics: ['dotnet'] },
  { name: 'Tailwind CSS', category: 'Frameworks', packages: ['tailwindcss'], topics: ['tailwindcss'] },
  { name: 'Node.js', category: 'Frameworks', files: ['package.json'] },

  // Databases
  { name: 'PostgreSQL', category: 'Databases', packages: ['pg', 'psycopg2', 'psycopg2-binary', 'asyncpg'], topics: ['postgresql', 'postgres'] },
  { name: 'MySQL', category: 'Databases', packages: ['mysql', 'mysql2', 'pymysql'], topics: ['mysql'] },
  { name: 'SQLite', category: 'Databases', packages: ['sqlite3', 'better-sqlite3'], topics: ['sqlite'] },
  { name: 'MongoDB', category: 'Databases', packages: ['mongodb', 'mongoose', 'pymongo'], topics: ['mongodb'] },
  { name: 'Redis', category: 'Databases', packages: ['redis', 'ioredis'], topics: ['redis'] },
  { name: 'Firebase', category: 'Databases', packages: ['firebase', 'firebase-admin'], topics: ['firebase'] },
  { name: 'Supabase', category: 'Databases', packages: ['@supabase/supabase-js'], topics: ['supabase'] },
  { name: 'Prisma', category: 'Databases', packages: ['prisma', '@prisma/client'], topics: ['prisma'] },

  // AI / ML
  { name: 'Ollama', category: 'AI / ML', packages: ['ollama'], topics: ['ollama'] },
  { name: 'TensorFlow', category: 'AI / ML', packages: ['tensorflow'], topics: ['tensorflow'] },
  { name: 'PyTorch', category: 'AI / ML', packages: ['torch'], topics: ['pytorch'] },
  { name: 'Scikit-learn', category: 'AI / ML', packages: ['scikit-learn'], topics: ['scikit-learn', 'sklearn'] },
  { name: 'OpenAI API', category: 'AI / ML', packages: ['openai'], topics: ['openai'] },
  { name: 'LangChain', category: 'AI / ML', packages: ['langchain'], topics: ['langchain'] },
  { name: 'Hugging Face', category: 'AI / ML', packages: ['transformers'], topics: ['huggingface', 'transformers'] },
  { name: 'NLP', category: 'AI / ML', packages: ['nltk', 'spacy'], topics: ['nlp'] },

  // Developer Tools
  { name: 'Git', category: 'Developer Tools', files: ['.gitignore'] },
  { name: 'Docker', category: 'Developer Tools', files: ['Dockerfile', 'docker-compose.yml'], topics: ['docker'] },
  { name: 'GitHub Actions', category: 'Developer Tools', files: ['.github/workflows'], topics: ['github-actions', 'ci-cd'] },
  { name: 'ESLint', category: 'Developer Tools', packages: ['eslint'] },
  { name: 'Jest', category: 'Developer Tools', packages: ['jest'] },
  { name: 'Webpack', category: 'Developer Tools', packages: ['webpack'] },
  { name: 'Vite', category: 'Developer Tools', packages: ['vite'] },

  // Cloud / Deployment
  { name: 'Vercel', category: 'Cloud / Deployment', files: ['vercel.json'], topics: ['vercel'] },
  { name: 'Netlify', category: 'Cloud / Deployment', files: ['netlify.toml'], topics: ['netlify'] },
  { name: 'AWS', category: 'Cloud / Deployment', packages: ['aws-sdk', '@aws-sdk/client-s3', 'boto3'], topics: ['aws'] },
  { name: 'Azure', category: 'Cloud / Deployment', packages: ['@azure/identity'], topics: ['azure'] },
  { name: 'Google Cloud', category: 'Cloud / Deployment', packages: ['@google-cloud/storage', 'google-cloud'], topics: ['gcp', 'google-cloud'] },
  { name: 'Kubernetes', category: 'Cloud / Deployment', files: ['k8s'], topics: ['kubernetes', 'k8s'] }
];

export function findCatalogEntry(name: string): CatalogEntry | undefined {
  const lower = name.toLowerCase();
  return TECH_CATALOG.find((e) => e.name.toLowerCase() === lower);
}
