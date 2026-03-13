import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const blogDir = path.join(__dirname, '../public/blog');
const outputFile = path.join(blogDir, 'posts.json');

// Create blog directory if it doesn't exist
if (!fs.existsSync(blogDir)) {
  fs.mkdirSync(blogDir, { recursive: true });
}

// Function to parse frontmatter from markdown
function parseFrontmatter(content) {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  
  if (!match) return null;
  
  const frontmatter = match[1];
  const body = match[2];
  
  const data = {};
  
  // Parse each line of frontmatter
  frontmatter.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > -1) {
      const key = line.substring(0, colonIndex).trim();
      let value = line.substring(colonIndex + 1).trim();
      
      // Remove quotes
      value = value.replace(/^["']|["']$/g, '');
      
      // Handle arrays
      if (value.startsWith('[') && value.endsWith(']')) {
        value = value.slice(1, -1).split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
      }
      
      data[key] = value;
    }
  });
  
  return { frontmatter: data, body };
}

// Read all .md files from the blog directory
const posts = [];

if (fs.existsSync(blogDir)) {
  const files = fs.readdirSync(blogDir).filter(file => file.endsWith('.md'));
  
  files.forEach(file => {
    const filePath = path.join(blogDir, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const parsed = parseFrontmatter(content);
    
    if (parsed) {
      const slug = file.replace('.md', '');
      const { frontmatter } = parsed;
      
      posts.push({
        slug,
        title: frontmatter.title || 'Untitled',
        date: frontmatter.date || new Date().toISOString(),
        excerpt: frontmatter.excerpt || '',
        featuredImage: frontmatter.featuredImage || null,
        tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : []
      });
    }
  });
}

// Sort posts by date (newest first)
posts.sort((a, b) => new Date(b.date) - new Date(a.date));

// Write the index file
fs.writeFileSync(outputFile, JSON.stringify(posts, null, 2));

console.log(`✅ Generated blog index with ${posts.length} post(s)`);
