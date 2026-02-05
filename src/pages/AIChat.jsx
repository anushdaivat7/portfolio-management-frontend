
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { aiAPI } from '../services/api';

const PREDEFINED_QUESTIONS = [
  'Is my portfolio suitable for long-term investing?',
  'How diversified is my portfolio?',
  'What is the risk level of my portfolio?',
  'Should I invest more in this portfolio?',
  'Suggest a portfolio name',
  'How can I reduce my portfolio risk?',
  'What happens if the market crashes?',
];

export default function AIChat() {
  const [selectedQuestion, setSelectedQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const askQuestion = async (question) => {
    try {
      setLoading(true);
      setSelectedQuestion(question);
      setAnswer('');

      const res = await aiAPI.chat(question);
      setAnswer(res.data.answer);
    } catch (e) {
      toast.error('AI service unavailable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <h1 className="text-4xl font-bold">
        Portfolio AI Assistant
      </h1>

      <p className="text-gray-400">
        Select a question to get instant portfolio insights.
      </p>

      {/* PREDEFINED QUESTIONS */}
      <div className="glass-card">
        <h2 className="text-xl font-bold mb-4">Ask a Question</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PREDEFINED_QUESTIONS.map((q) => (
            <motion.button
              key={q}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => askQuestion(q)}
              className="px-4 py-3 text-left rounded-xl bg-white/5 hover:bg-white/10 transition-all"
            >
              {q}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ANSWER */}
      {(loading || answer) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
        >
          <h3 className="text-lg font-bold mb-2">AI Response</h3>

          {loading ? (
            <p className="text-gray-400">Analyzing portfolio...</p>
          ) : (
            <>
              <p className="text-sm text-gray-400 mb-2">
                Question: {selectedQuestion}
              </p>
              <p className="text-base leading-relaxed">{answer}</p>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
}