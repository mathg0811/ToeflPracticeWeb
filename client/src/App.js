import React, { useState } from 'react';

function App() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const getQuestion = async () => {
    setLoading(true);
    const response = await fetch('http://localhost:3001/api/question');
    const data = await response.json();
    setQuestion(data.question);
    setAnswer('');
    setFeedback(null);
    setLoading(false);
  };

  const getFeedback = async () => {
    if (!answer.trim()) {
      alert('Please write an answer before submitting.');
      return;
    }
    setLoading(true);
    const response = await fetch('http://localhost:3001/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, answer }),
    });
    const data = await response.json();
    setFeedback(data.feedback);
    setLoading(false);
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-4">TOEFL Writing Practice</h1>
      <div className="card">
        <div className="card-body">
          <button className="btn btn-primary mb-3" onClick={getQuestion} disabled={loading}>
            {loading ? 'Loading...' : 'Get New Question'}
          </button>
          {question && (
            <div>
              <h5 className="card-title">Question:</h5>
              <p className="card-text">{question}</p>
              <hr />
              <div className="form-group">
                <label htmlFor="answer">Your Answer:</label>
                <textarea
                  id="answer"
                  className="form-control"
                  rows="15"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write your answer here..."
                ></textarea>
              </div>
              <button className="btn btn-success" onClick={getFeedback} disabled={loading}>
                {loading ? 'Getting Feedback...' : 'Get Feedback'}
              </button>
            </div>
          )}
        </div>
      </div>

      {feedback && (
        <div className="card mt-4">
          <div className="card-body">
            <h5 className="card-title">Feedback</h5>
            <div id="feedback-content">
                <h6>Estimated Score:</h6>
                <p>{feedback.estimatedScore}</p>
                <h6>Corrected Version (Estimated Score: {feedback.correctedScore}):</h6>
                <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.correctedVersion}</p>
                <h6>Perfect Score Version:</h6>
                <p style={{ whiteSpace: 'pre-wrap' }}>{feedback.perfectScoreVersion}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;