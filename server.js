const express = require('express');
const app = express();
const port = 3001;
const cors = require('cors');
const fs = require('fs');
const path = require('path');

app.use(express.json());
app.use(cors());

const questions = [
    "Do you agree or disagree with the following statement? It is better to enjoy your money when you earn it than to save your money for some time in the future. Use specific reasons and examples to support your opinion.",
    "Do you agree or disagree with the following statement? The internet has made our lives easier, but it has also created new problems. Use specific reasons and examples to support your opinion.",
    "Do you agree or disagree with the following statement? It is more important for students to understand ideas and concepts than it is for them to learn facts. Use specific reasons and examples to support your opinion."
];

const generateFeedback = (answer) => {
    // This is a simplified feedback generation logic.
    let estimatedScore = 20;
    let correctedVersion = answer;
    let corrections = [];

    if (answer.length < 150) {
        estimatedScore -= 3;
        corrections.push("Your answer is quite short. Try to elaborate more on your points to develop your arguments fully.");
    } else if (answer.length > 400) {
        estimatedScore += 2;
    } else {
        estimatedScore += 1;
    }

    if (/(I|we|you|they) is/i.test(answer) || /(he|she|it) are/i.test(answer)) {
        estimatedScore -= 2;
        correctedVersion = correctedVersion.replace(/(I|we|you|they) is/gi, (match, p1) => `${p1} are`);
        correctedVersion = correctedVersion.replace(/(he|she|it) are/gi, (match, p1) => `${p1} is`);
        corrections.push("I found some subject-verb agreement errors (e.g., 'he are', 'I is'). I've corrected them in the version below.");
    } else {
        estimatedScore += 1;
    }

    const words = answer.toLowerCase().match(/\b(\w+)\b/g) || [];
    const wordCounts = words.reduce((acc, word) => {
        acc[word] = (acc[word] || 0) + 1;
        return acc;
    }, {});
    const repetitiveWords = Object.keys(wordCounts).filter(word => wordCounts[word] > 5 && word.length > 3);
    if (repetitiveWords.length > 0) {
        estimatedScore -= 1;
        corrections.push(`You used some words like '${repetitiveWords.join(', ')}' frequently. Try using synonyms to improve vocabulary range.`);
    }

    estimatedScore = Math.max(15, Math.min(28, estimatedScore));
    const correctedScore = Math.min(30, estimatedScore + 3);

    const perfectScoreVersion = `(This is an example of a high-scoring response based on your general argument. It is not a direct correction of your text but a model to aim for.)\n\nMaintaining the core argument that [main idea from user's answer, e.g., 'saving money is crucial'], a top-scoring response would likely build upon this foundation with more sophisticated language and structure. For instance, instead of simply stating the benefits, it would intricately weave together compelling examples and nuanced reasoning. The introduction might present the debate's complexity, followed by body paragraphs each dedicated to a distinct, well-supported point—such as long-term security, the power of compound interest, or the peace of mind that financial stability affords. Furthermore, it would employ a wider lexical range and more complex sentence constructions, seamlessly transitioning between ideas to create a persuasive and coherent argument that fully addresses the prompt's requirements.`;

    if (corrections.length === 0) {
        corrections.push("Your writing is quite clean! I couldn't find any obvious errors. For the next level, focus on using more varied sentence structures and advanced vocabulary.");
    }

    return {
        estimatedScore: `${estimatedScore - 2}-${estimatedScore}`,
        correctedVersion: correctedVersion + `\n\n--- \n**Feedback & Suggestions:**\n- ${corrections.join('\n- ')}`,
        correctedScore: `${correctedScore - 2}-${correctedScore}`,
        perfectScoreVersion,
    };
};

app.get('/api/question', (req, res) => {
    const question = questions[Math.floor(Math.random() * questions.length)];
    res.json({ question });
});

app.post('/api/feedback', async (req, res) => {
    const { question, answer } = req.body;

    const feedback = generateFeedback(answer);

    const today = new Date().toISOString().slice(0, 10);
    const practiceDir = path.join('/mnt/c/Users/jdsil/workspace/Toefl/writing', `practice-${today}`);

    if (!fs.existsSync(practiceDir)){
        fs.mkdirSync(practiceDir, { recursive: true });
    }

    fs.writeFileSync(path.join(practiceDir, 'question.md'), question);
    fs.writeFileSync(path.join(practiceDir, 'answer.txt'), answer);
    fs.writeFileSync(path.join(practiceDir, 'feedback.json'), JSON.stringify(feedback, null, 2));


    res.json({ feedback });
});

app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
});