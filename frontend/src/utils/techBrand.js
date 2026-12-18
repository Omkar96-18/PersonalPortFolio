// Brand Color Mapping helper for technologies
export const getTechBrandColor = (name) => {
  const n = (name || '').toLowerCase();
  if (n.includes('python')) return '#3776AB';
  if (n.includes('react')) return '#61DAFB';
  if (n.includes('next')) return '#A3B3C6';
  if (n.includes('django')) return '#10B981';
  if (n.includes('fastapi')) return '#059669';
  if (n.includes('flask')) return '#94A3B8';
  if (n.includes('go') || n === 'golang') return '#00ADD8';
  if (n.includes('pytorch') || n.includes('torch')) return '#EE4C2C';
  if (n.includes('tensor')) return '#FF6F00';
  if (n.includes('scikit')) return '#F7931E';
  if (n.includes('postgres') || n.includes('sql') || n.includes('pgvector')) return '#38BDF8';
  if (n.includes('docker') || n.includes('ci/cd')) return '#2496ED';
  if (n.includes('javascript') || n === 'js') return '#F7DF1E';
  if (n.includes('html') || n.includes('css')) return '#E34F26';
  if (n.includes('n8n')) return '#EA4B71';
  if (n.includes('crew') || n.includes('rag') || n.includes('nlp')) return '#F62440';
  if (n.includes('data science')) return '#8B5CF6';
  return '#F62440';
};
