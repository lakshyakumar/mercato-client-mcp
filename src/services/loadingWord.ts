const words = [
  'thinking',
  'pondering',
  'contemplating',
  'brewing',
  'reflecting',
  'processing',
  'reasoning',
  'deliberating',
  'mulling',
  'weighing',
  'calculating',
  'considering',
  'ruminating',
  'analyzing',
  'cogitating',
  'synthesizing',
  'inferring',
  'deducing',
  'hypothesizing',
  'formulating',
];

export async function loadingWord() {
  const word = words[Math.floor(Math.random() * words.length)];
  return { word };
}
