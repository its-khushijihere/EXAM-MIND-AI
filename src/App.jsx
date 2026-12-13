
import { useState } from 'react'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [marks, setMarks] = useState(50)
  const [difficulty, setDifficulty] = useState('Medium')
  const [message, setMessage] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [exam, setExam] = useState('')
  const [answers, setAnswers] = useState('')
  const [evaluation, setEvaluation] = useState('')
  const [isEvaluating, setIsEvaluating] = useState(false)
  function handleFile(event) {
    const selectedFile = event.target.files[0]

    if (selectedFile) {
      setFile(selectedFile)
      setMessage('')
    }
  }

async function generatePaper() {
  if (!file) {
    setMessage('Please upload your study notes first!')
    return
  }

  if (Number(marks) < 1 || Number(marks) > 100) {
    setMessage('Marks must be between 1 and 100.')
    return
  }

  setIsGenerating(true)
  setMessage('AI is reading your notes and preparing your exam...')
  setExam('')

  const formData = new FormData()
  formData.append('file', file)
  formData.append('marks', marks)
  formData.append('difficulty', difficulty)

  try {
    const response = await fetch('http://127.0.0.1:5000/api/generate', {
      method: 'POST',
      body: formData
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Exam generation failed.')
    }

    setExam(data.exam)
    setMessage('Your exam has been generated successfully!')

  } catch (error) {
    console.error(error)
    setMessage(error.message || 'Could not connect to the backend.')
  } finally {
    setIsGenerating(false)
  }
}

async function evaluateAnswers() {
  if (!file || !exam) {
    setMessage('Generate an exam first.')
    return
  }

  if (!answers.trim()) {
    setMessage('Please enter your answers first.')
    return
  }

  setIsEvaluating(true)
  setEvaluation('')
  setMessage('Gemini is evaluating your answers...')

  const formData = new FormData()
  formData.append('file', file)
  formData.append('exam', exam)
  formData.append('answers', answers)

  try {
    const response = await fetch(
      'http://127.0.0.1:5000/api/evaluate',
      {
        method: 'POST',
        body: formData
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Evaluation failed.')
    }

    setEvaluation(data.evaluation)
    setMessage('Your answers have been evaluated!')

  } catch (error) {
    console.error(error)
    setMessage(error.message || 'Could not evaluate your answers.')
  } finally {
    setIsEvaluating(false)
  }
}

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>ExamMind<span className="brand-ai"> AI</span></span>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          <button className="nav-item active">⌂ <span>Dashboard</span></button>
          <button className="nav-item">▤ <span>My Exams</span></button>
          <button className="nav-item">◈ <span>My Notes</span></button>
          <button className="nav-item">◎ <span>Analytics</span></button>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">S</div>
          <div>
            <strong>Student Workspace</strong>
            <small>Learning mode activated</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>YOUR LEARNING SPACE</span>
          <div className="status"><span></span> AI SYSTEM ONLINE</div>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">✦ YOUR PERSONAL AI STUDY PARTNER</p>
            <h1>Make learning<br />your <span>superpower.</span></h1>
            <p className="subtitle">
              Turn your notes into smart exams. Discover your weak spots.
              Get better with every attempt.
            </p>
          </div>
          <div className="hero-orb">
            <div className="orb-inner">✦</div>
            <span className="orbit orbit-one"></span>



            <span className="orbit orbit-two"></span>
          </div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <span>📚</span>
            <p>Exams attempted</p>
            <h2>0</h2>
            <small>Your journey starts here</small>
          </div>
          <div className="stat-card">
            <span>🎯</span>
            <p>Average score</p>
            <h2>--</h2>
            <small>Waiting for your first exam</small>
          </div>
          <div className="stat-card">
            <span>⚡</span>
            <p>Learning streak</p>
            <h2>0 days</h2>
            <small>Start building your streak</small>
          </div>
        </section>

        <section className="workspace">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE PAPER LAB</p>
              <h2>Create your examination</h2>
            </div>
            <span className="lab-tag">✦ AI POWERED</span>
          </div>

          <div className="builder">
            <label className="upload-box">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFile}
              />
              <span className="upload-icon">⇧</span>
              <strong>{file ? file.name : 'Drop your study notes here'}</strong>
              <span>{file ? 'File selected successfully' : 'or click to browse your files'}</span>
              <small>PDF · DOCX · TXT</small>
            </label>

            <div className="settings">
              <label>
                TOTAL MARKS
                <input
                  type="number"
                  min="10"
                  max="200"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                />
              </label>

              <label>
                DIFFICULTY LEVEL
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                  <option>Mixed</option>
                </select>
              </label>

              <button
                className="generate-btn"
                onClick={generatePaper}
               disabled={isGenerating}
              >
               {isGenerating ? 'Generating...' : '✦ Generate my paper →'}
            </button>

              {message && <p className="message">{message}</p>}
              
             {exam && (
              <div className="exam-result">
               <h2>Your Generated Examination</h2>
               <pre>{exam}</pre>

               <h3>Submit Your Answers</h3>

               <textarea
                placeholder="Write your answers here. Label them Q1, Q2, Q3..."
                value={answers}
                onChange={(e) => setAnswers(e.target.value)}
                rows={8}
               />

              <button
               className="generate-btn"
               onClick={evaluateAnswers}
                disabled={isEvaluating}
              >
                {isEvaluating ? 'Evaluating...' : '✦ Evaluate my answers'}
              </button>

              {evaluation && (
               <div className="evaluation-result">
                <h3>Your Performance Report</h3>
                <pre>{evaluation}</pre>
               </div>
              )}
           </div>
           )}

            </div>
          </div>
        </section>

        <footer>EXAMMIND AI <span>·</span> STUDY SMARTER, NOT HARDER ✦</footer>
      </main>
    </div>
  )
 }

export default App
