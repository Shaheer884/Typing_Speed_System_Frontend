import React, { useState, useEffect, useRef } from 'react';
import { saveScore } from '../services/api';
import { Clock, Type, Wrench, AtSign, Hash } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { generate } from 'random-words';

const generateText = (wordCount, usePunctuation = false, useNumbers = false) => {
  let words = generate(wordCount);
  if (!Array.isArray(words)) words = [words];

  let result = [];
  for (let i = 0; i < wordCount; i++) {
    let word = words[i];
    if (useNumbers && Math.random() > 0.8) {
      word += Math.floor(Math.random() * 100);
    }
    if (usePunctuation && Math.random() > 0.8) {
      const punct = ['.', ',', '?', '!', ';', ':'][Math.floor(Math.random() * 6)];
      word += punct;
    }
    result.push(word);
  }
  return result.join(' ');
};

const TypingTest = () => {
  const [mode, setMode] = useState('time');
  const [timeOption, setTimeOption] = useState(60);
  const [wordOption, setWordOption] = useState(20);
  const [usePunctuation, setUsePunctuation] = useState(false);
  const [useNumbers, setUseNumbers] = useState(false);

  const [currentText, setCurrentText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [results, setResults] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [wpmHistory, setWpmHistory] = useState([]);
  const inputRef = useRef(null);
  const userInputRef = useRef('');
  const typingBoardRef = useRef(null);

  useEffect(() => {
    // Regenerate text when options change
    if (mode === 'words') {
      setCurrentText(generateText(wordOption, usePunctuation, useNumbers));
      setTimeLeft(0);
    } else {
      // time mode or others
      setCurrentText(generateText(100, usePunctuation, useNumbers)); // generate a lot for time mode
      setTimeLeft(timeOption);
    }
    setUserInput('');
    userInputRef.current = '';
    setIsActive(false);
    setResults(null);
    setWpmHistory([]);
  }, [mode, timeOption, wordOption, usePunctuation, useNumbers]);

  const startTest = () => {
    setIsActive(true);
    setUserInput('');
    if (mode === 'time') {
      setTimeLeft(timeOption);
    }
    setStartTime(Date.now());
    setResults(null);
    setWpmHistory([]);
    setTimeout(() => {
      inputRef.current.focus();
      typingBoardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 0);
  };

  useEffect(() => {
    let interval = null;
    if (isActive) {
      interval = setInterval(() => {
        if (mode === 'time') {
          setTimeLeft(t => {
            if (t <= 1) {
              clearInterval(interval);
              setTimeout(handleTestEnd, 0);
              return 0;
            }
            return t - 1;
          });
        }

        // Track History
        const currentChars = userInputRef.current.length;
        const elapsed = (Date.now() - startTime) / 1000;
        if (elapsed > 0.5) {
          const wpm = Math.round((currentChars / 5) / (elapsed / 60));
          setWpmHistory(prev => [...prev, { time: Math.round(elapsed), wpm: wpm || 0 }]);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, mode, startTime]);

  useEffect(() => {
    if (isActive && mode === 'words' && userInput.length >= currentText.length && currentText.length > 0) {
      handleTestEnd();
    }
  }, [userInput, isActive, mode, currentText]);

  const handleTestEnd = async () => {
    setIsActive(false);
    const totalChars = userInput.length;

    // Calculate elapsed time in minutes
    let timeElapsedInMinutes = 1;
    if (mode === 'time') {
      timeElapsedInMinutes = timeOption / 60;
    } else if (startTime) {
      timeElapsedInMinutes = (Date.now() - startTime) / 1000 / 60;
    }

    const wpm = totalChars > 0 ? Math.round((totalChars / 5) / timeElapsedInMinutes) : 0;

    let correctChars = 0;
    userInput.split('').forEach((char, index) => {
      if (char === currentText[index]) correctChars++;
    });

    const accuracy = totalChars > 0 ? Math.round((correctChars / totalChars) * 100) : 0;
    const errors = totalChars - correctChars;

    // Calculate Consistency
    let consistency = 0;
    if (wpmHistory.length > 0) {
      const wpms = wpmHistory.map(h => h.wpm);
      const avg = wpms.reduce((a, b) => a + b, 0) / wpms.length;
      const variance = wpms.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / wpmHistory.length;
      const stdDev = Math.sqrt(variance);
      const cv = stdDev / (avg || 1);
      consistency = Math.max(0, Math.round((1 - cv) * 100)); // basic standard deviation to percentage
    }

    const finalResults = { wpm, accuracy, errors, time: Math.round(timeElapsedInMinutes * 60), consistency, history: wpmHistory };

    setResults(finalResults);

    const user = localStorage.getItem('profile');
    if (user) {
      try {
        await saveScore(finalResults);
      } catch (err) {
        console.error("Score sync failed", err);
      }
    }
  };

  return (
    <div className="row justify-content-center py-5">
      <div className="col-lg-10">
        <div className="custom-card overflow-hidden">
          {/* Header */}
          <div className="card-header border-0 p-4">
            <h4 className="mb-4 fw-extra-bold text-white text-center">Challenge Protocol</h4>

            {/* Settings Options Bar */}
            <div className="options-bar mx-auto d-flex flex-wrap justify-content-center align-items-center gap-3 py-2 px-4 rounded-4" style={{ background: 'rgba(15, 23, 42, 0.6)', width: 'fit-content', border: '1px solid rgba(255,255,255,0.05)' }}>

              {/* Punctuation & Numbers */}
              <div className="d-flex align-items-center gap-2">
                <button className={`option-btn ${usePunctuation ? 'active' : ''}`} onClick={() => setUsePunctuation(!usePunctuation)}>
                  <AtSign size={14} className="me-1" /> punctuation
                </button>
                <button className={`option-btn ${useNumbers ? 'active' : ''}`} onClick={() => setUseNumbers(!useNumbers)}>
                  <Hash size={14} className="me-1" /> numbers
                </button>
              </div>

              <div className="vertical-separator" style={{ width: '2px', height: '24px', background: 'rgba(255,255,255,0.1)' }}></div>

              {/* Modes */}
              <div className="d-flex align-items-center gap-2">
                <button className={`option-btn ${mode === 'time' ? 'active' : ''}`} onClick={() => setMode('time')}>
                  <Clock size={14} className="me-1" /> time
                </button>
                <button className={`option-btn ${mode === 'words' ? 'active' : ''}`} onClick={() => setMode('words')}>
                  <Type size={14} className="me-1" /> words
                </button>
              </div>

              <div className="vertical-separator" style={{ width: '2px', height: '24px', background: 'rgba(255,255,255,0.1)' }}></div>

              {/* Scope Options */}
              <div className="d-flex align-items-center gap-2">
                {mode === 'time' && (
                  <>
                    {[15, 30, 60, 120].map(val => (
                      <button key={val} className={`option-btn ${timeOption === val ? 'active' : ''}`} onClick={() => setTimeOption(val)}>
                        {val}
                      </button>
                    ))}
                    <button className="option-btn" onClick={() => {
                      const custom = prompt('Enter custom time in seconds:', '10');
                      if (custom && !isNaN(custom)) setTimeOption(parseInt(custom));
                    }}><Wrench size={14} /></button>
                  </>
                )}
                {mode === 'words' && (
                  <>
                    {[10, 20, 50, 100].map(val => (
                      <button key={val} className={`option-btn ${wordOption === val ? 'active' : ''}`} onClick={() => setWordOption(val)}>
                        {val}
                      </button>
                    ))}
                    <button className="option-btn" onClick={() => {
                      const custom = prompt('Enter custom word count:', '30');
                      if (custom && !isNaN(custom)) setWordOption(parseInt(custom));
                    }}><Wrench size={14} /></button>
                  </>
                )}
              </div>
            </div>

            {mode === 'time' && (
              <div className="mt-4 text-center">
                <div className="d-inline-block px-4 py-2 rounded-pill font-monospace" style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid var(--accent-primary)', color: 'var(--accent-primary)' }}>
                  {timeLeft}s REMAINING
                </div>
              </div>
            )}
          </div>

          <div className="card-body p-5">
            {/* Visual Typing Engine */}
            {!results && (
              <div
                ref={typingBoardRef}
                className="text-display mb-5 p-4 rounded-4 position-relative"
                style={{ background: 'rgba(15, 23, 42, 0.4)', minHeight: '180px' }}
                onClick={() => inputRef.current.focus()}
              >
                <div style={{ wordBreak: 'break-word', userSelect: 'none' }}>
                  {currentText.split('').map((char, index) => {
                    let statusClass = "text-muted opacity-50";
                    if (index < userInput.length) {
                      statusClass = userInput[index] === char ? 'char-correct' : 'char-error';
                    }

                    let isCursor = isActive && index === userInput.length;

                    return (
                      <span key={index} className={`position-relative ${statusClass} ${isCursor ? 'cursor-active' : ''}`}>
                        {char}
                      </span>
                    );
                  })}
                  {isActive && userInput.length === currentText.length && (
                    <span className="cursor-active position-relative"></span>
                  )}
                </div>
              </div>
            )}

            {/* Hidden capture element */}
            <textarea
              ref={inputRef}
              className="position-absolute opacity-0"
              value={userInput}
              onChange={(e) => {
                setUserInput(e.target.value);
                userInputRef.current = e.target.value;
              }}
              disabled={!isActive}
              autoFocus
            />

            {/* Performance Metrics */}
            {results && (
              <div className="mb-5">
                {/* Graph */}
                <div className="p-4 rounded-4 mb-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', height: '240px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={results.history}>
                      <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickFormatter={(val) => `${val}s`} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{ backgroundColor: 'var(--card-dark)', border: 'none', borderRadius: '8px' }}
                        itemStyle={{ color: 'var(--accent-primary)' }}
                      />
                      <Line type="monotone" dataKey="wpm" stroke="var(--accent-primary)" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="row g-4">
                  <div className="col-md-4">
                    <div className="p-4 rounded-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <p className="text-muted small fw-bold text-uppercase mb-2 tracking-widest">Velocity</p>
                      <h2 className="display-5 fw-extra-bold text-white mb-0">{results.wpm} <span className="fs-5 text-muted">WPM</span></h2>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="p-4 rounded-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <p className="text-muted small fw-bold text-uppercase mb-2 tracking-widest">Precision</p>
                      <h2 className="display-5 fw-extra-bold text-white mb-0" style={{ color: 'var(--correct-green)' }}>{results.accuracy}%</h2>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="p-4 rounded-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <p className="text-muted small fw-bold text-uppercase mb-2 tracking-widest">Anomalies</p>
                      <h2 className="display-5 fw-extra-bold mb-0 text-danger">{results.errors}</h2>
                    </div>
                  </div>
                  <div className="col-md-6 mt-4">
                    <div className="p-4 rounded-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <p className="text-muted small fw-bold text-uppercase mb-2 tracking-widest">Consistency</p>
                      <h2 className="display-5 fw-extra-bold text-white mb-0">{results.consistency}%</h2>
                    </div>
                  </div>
                  <div className="col-md-6 mt-4">
                    <div className="p-4 rounded-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <p className="text-muted small fw-bold text-uppercase mb-2 tracking-widest">Time</p>
                      <h2 className="display-5 fw-extra-bold text-white mb-0">{results.time}s</h2>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="text-center mt-4">
              {!isActive && (
                <button onClick={startTest} className="btn-cyber px-5 py-3 shadow-lg">
                  {results ? 'RESTART TYPING' : 'START TYPING'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingTest;