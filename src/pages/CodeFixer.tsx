import { useState } from 'react';
import { Bug, Wand2, Loader2, Code, FileText, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'motion/react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';
import { generateText } from '../lib/gemini';

export default function CodeFixer() {
  const [code, setCode] = useState('// Paste your buggy code here...\n\nfunction calculateSum(a, b) {\n  return a + c;\n}');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFix = async () => {
    if (!code.trim() || loading) return;
    setLoading(true);
    setResult(null);

    try {
      const prompt = `Analyze and fix the following code. Point out the bugs and provide the corrected version with explanations.\n\nCODE:\n\`\`\`\n${code}\n\`\`\``;
      const response = await generateText(prompt, "You are a senior debugging assistant. Be concise and precise.");
      setResult(response || 'Failed to analyze code.');
    } catch (error) {
      console.error(error);
      setResult('Error while fixing code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 md:p-12 max-w-6xl mx-auto w-full">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-black rounded-2xl flex items-center justify-center">
          <Bug className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tight">CODE REPAIR</h1>
          <p className="text-gray-500 font-medium">Scan and patch vulnerabilities in your code blocks.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Source Buffer</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-200" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-200" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-200" />
              </div>
            </div>
            <div className="flex-1 font-mono text-sm">
              <Editor
                value={code}
                onValueChange={code => setCode(code)}
                highlight={code => highlight(code, languages.js, 'javascript')}
                padding={24}
                style={{
                  fontFamily: '"Fira code", "Fira Mono", monospace',
                  minHeight: '100%',
                  background: 'transparent'
                }}
                className="focus:outline-none"
              />
            </div>
          </div>
          
          <button
            onClick={handleFix}
            disabled={loading || !code.trim()}
            className="w-full py-5 bg-black text-white font-black rounded-2xl shadow-xl hover:shadow-black/20 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:translate-y-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                ANALYZING BUFFER...
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                REPAIR CODE
              </>
            )}
          </button>
        </div>

        <div className="space-y-6">
          {result ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span className="text-xs font-bold uppercase tracking-wider text-gray-900">Analysis Result</span>
              </div>
              <div className="p-8 prose prose-sm max-w-none leading-relaxed">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </motion.div>
          ) : (
            <div className="h-full min-h-[400px] border-2 border-dashed border-gray-100 rounded-3xl flex flex-col items-center justify-center text-center p-12 text-gray-300">
              <FileText className="w-16 h-16 mb-4 opacity-20" />
              <p className="font-bold uppercase tracking-widest text-xs opacity-50">Results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
