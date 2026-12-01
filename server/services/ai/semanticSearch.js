/**
 * Semantic Destination Search (TF-IDF + cosine similarity)
 * Docs = name+country+tags+description+highlights. Query is expanded with synonyms.
 * SWAP IN REAL EMBEDDINGS:
 *  1. On seed, call OpenAI text-embedding-3-small or Voyage voyage-3 per destination, store vector in Mongo field embedding:[Number].
 *  2. At query time embed query with same model, cosine vs stored vectors, or use Atlas Vector Search / Pinecone / pgvector.
 *  3. Keep this TF-IDF implementation as offline fallback.
 */
function tokenize(t = '') { return t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2); }
const SYNONYMS = { romantic: ['honeymoon', 'couple', 'romantic'], peaceful: ['calm', 'serene', 'peaceful', 'quiet'], cheap: ['budget', 'affordable', 'backpacker'], luxury: ['premium', 'luxury', 'resort'], adventure: ['trek', 'adventure', 'hiking'], beach: ['beach', 'coast', 'sea', 'island'] };
function expand(tokens) {
  const out = [...tokens];
  tokens.forEach(t => {
    if (SYNONYMS[t]) out.push(...SYNONYMS[t]);
    Object.entries(SYNONYMS).forEach(([k, v]) => { if (v.includes(t)) out.push(k); });
  });
  return out;
}
function tfidfVectors(docs) {
  const N = docs.length; const df = {};
  docs.forEach(d => { [...new Set(d.tokens)].forEach(t => { df[t] = (df[t] || 0) + 1; }); });
  return docs.map(d => {
    const tf = {}; d.tokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
    const vec = {}; Object.keys(tf).forEach(t => { vec[t] = (tf[t] / d.tokens.length) * Math.log(1 + N / (1 + df[t])); });
    return vec;
  });
}
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  Object.keys(a).forEach(k => { na += a[k] * a[k]; if (b[k]) dot += a[k] * b[k]; });
  Object.values(b).forEach(v => { nb += v * v; });
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}
function semanticSearch(destinations, query, limit = 10) {
  const docs = destinations.map(d => ({ dest: d, tokens: tokenize(`${d.name} ${d.country} ${(d.tags || []).join(' ')} ${d.description} ${(d.highlights || []).join(' ')}`) }));
  const vecs = tfidfVectors(docs);
  const qTokens = expand(tokenize(query));
  const qtf = {}; qTokens.forEach(t => { qtf[t] = (qtf[t] || 0) + 1; });
  const qvec = {}; Object.keys(qtf).forEach(t => { qvec[t] = qtf[t] / Math.max(1, qTokens.length); });
  return docs.map((d, i) => ({ destination: d.dest, score: Math.round(cosine(qvec, vecs[i]) * 1000) / 1000 })).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}
module.exports = { semanticSearch, tokenize };
