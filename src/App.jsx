import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Zap, Brain, MessageCircle, Repeat, ArrowRight, ArrowLeft, Send, CheckCircle, XCircle, RotateCw } from 'lucide-react';

// --- Main App Component ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [concept, setConcept] = useState('');
  const [learningSteps, setLearningSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);

  const handleStartLearning = (inputConcept) => {
    if (inputConcept.trim()) {
      setConcept(inputConcept);
      setLearningSteps([
        { id: 'chunking', title: 'Understand in Chunks', icon: BookOpen },
        { id: 'flashcards', title: 'Reinforce with Flashcards', icon: Zap },
        { id: 'feynman', title: 'Teach to Learn', icon: MessageCircle },
        { id: 'recall', title: 'Test Your Knowledge', icon: Repeat },
      ]);
      setCurrentStep(0);
      setCurrentPage('learning');
    }
  };
  
  const handleRestart = () => {
    setCurrentPage('home');
    setConcept('');
    setLearningSteps([]);
    setCurrentStep(0);
  };

  return (
    <div className="bg-gray-100 min-h-screen font-sans text-gray-800">
      <Header />
      <main className="p-4 sm:p-6 md:p-8">
        {currentPage === 'home' ? (
          <HomePage onStartLearning={handleStartLearning} />
        ) : (
          <LearningJourney 
            concept={concept} 
            steps={learningSteps}
            currentStep={currentStep}
            setCurrentStep={setCurrentStep}
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  );
}

// --- UI Components ---

function Header() {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-900">Concept Mastery Hub</h1>
        </div>
      </div>
    </header>
  );
}

function HomePage({ onStartLearning }) {
  const [inputValue, setInputValue] = useState('');
  const handleSubmit = (e) => {
    e.preventDefault();
    onStartLearning(inputValue);
  };

  return (
    <div className="max-w-3xl mx-auto text-center py-12">
      <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">Learn Anything, Faster.</h2>
      <p className="mt-4 text-xl text-gray-600">
        Deconstruct, understand, and master any concept using proven learning techniques.
      </p>
      <form onSubmit={handleSubmit} className="mt-10 flex flex-col items-center">
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Paste or type the concept you want to master here..."
          className="w-full max-w-xl p-4 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
          rows="4"
        ></textarea>
        <button
          type="submit"
          className="mt-6 w-full max-w-xs inline-flex items-center justify-center px-6 py-3 border border-transparent text-lg font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-transform transform hover:scale-105"
        >
          Start Learning
          <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
        </button>
      </form>
    </div>
  );
}

function LearningJourney({ concept, steps, currentStep, setCurrentStep, onRestart }) {
  const ActiveStepComponent = () => {
    const stepId = steps[currentStep]?.id;
    switch (stepId) {
      case 'chunking':
        return <ChunkingStep concept={concept} />;
      case 'flashcards':
        return <FlashcardStep concept={concept} />;
      case 'feynman':
        return <FeynmanStep concept={concept} />;
      case 'recall':
        return <QuizStep concept={concept} onRestart={onRestart} />;
      default:
        return <div className="p-6 bg-white rounded-xl shadow-lg"><h3 className="text-lg font-semibold">Coming Soon!</h3><p>This learning step is not yet implemented.</p></div>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto lg:grid lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-3">
        <Sidebar steps={steps} currentStep={currentStep} setCurrentStep={setCurrentStep} />
      </div>
      <div className="lg:col-span-9 mt-6 lg:mt-0">
        <ActiveStepComponent />
      </div>
    </div>
  );
}

function Sidebar({ steps, currentStep, setCurrentStep }) {
  return (
    <nav className="space-y-1 sticky top-8">
      {steps.map((step, index) => (
        <button
          key={step.id}
          onClick={() => setCurrentStep(index)}
          className={`w-full group flex items-center px-3 py-2 text-sm font-medium rounded-md text-left ${
            index === currentStep
              ? 'bg-indigo-100 text-indigo-700'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <step.icon className="h-5 w-5 mr-3" />
          <span>{step.title}</span>
        </button>
      ))}
    </nav>
  );
}

// --- Step-Specific Components ---

function ChunkingStep({ concept }) {
  const [isLoading, setIsLoading] = useState(true);
  const [chunks, setChunks] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchChunks = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:8080/api/learning/chunk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conceptText: concept }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        setChunks(data.chunks);
      } catch (error) {
        console.error("Failed to fetch chunks:", error);
        setError("Could not connect to the server. Please ensure the backend is running.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchChunks();
  }, [concept]);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
        <BookOpen className="mr-3 text-indigo-500"/> Understand in Chunks
      </h2>
      <p className="mt-2 text-gray-600">
        Here are the core ideas of "{concept}" broken down by AI. Review them to build a foundational understanding.
      </p>
      <div className="mt-6 space-y-4">
        {isLoading ? ( <div className="flex items-center justify-center h-40"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div><p className="ml-4 text-gray-600">Generating chunks from AI...</p></div>
        ) : error ? ( <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg"><p className="font-bold">Error</p><p>{error}</p></div>
        ) : (
          chunks.map((chunk, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-200"><p className="text-gray-800">{chunk}</p></div>
          ))
        )}
      </div>
    </div>
  );
}


function FlashcardStep({ concept }) {
  const [flashcards, setFlashcards] = useState([]);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFlashcards = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:8080/api/learning/flashcards', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ conceptText: concept }),
            });
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            setFlashcards(data);
        } catch (error) {
            console.error("Failed to fetch flashcards:", error);
            setError("Could not generate flashcards from the server.");
        } finally {
            setIsLoading(false);
        }
    };
    fetchFlashcards();
  }, [concept]);

  const handleNext = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setCurrentCard((prev) => (prev + 1) % flashcards.length);
  };

  const handlePrev = () => {
    if (flashcards.length === 0) return;
    setIsFlipped(false);
    setCurrentCard((prev) => (prev - 1 + flashcards.length) % flashcards.length);
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
        <Zap className="mr-3 text-indigo-500"/> Reinforce with Flashcards
      </h2>
      <p className="mt-2 text-gray-600">Click the card to flip it. Use the arrows to review the deck.</p>
      
      <div className="mt-6 flex flex-col items-center">
        {isLoading ? (
            <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div><p className="ml-4 text-gray-600">Creating flashcards from AI...</p></div>
        ) : error ? (
            <div className="h-64 flex items-center justify-center"><div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg"><p className="font-bold">Error</p><p>{error}</p></div></div>
        ) : (
          <div className="w-full max-w-lg h-64 perspective-1000 cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
            <div className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
              <div className="absolute w-full h-full backface-hidden bg-white border-2 border-indigo-300 rounded-xl shadow-lg flex items-center justify-center p-6">
                <p className="text-xl text-center text-gray-800">{flashcards[currentCard]?.q}</p>
              </div>
              <div className="absolute w-full h-full backface-hidden bg-indigo-50 border-2 border-indigo-300 rounded-xl shadow-lg flex items-center justify-center p-6 rotate-y-180">
                <p className="text-xl text-center text-indigo-900">{flashcards[currentCard]?.a}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center space-x-4">
          <button onClick={handlePrev} className="p-3 rounded-full bg-gray-200 hover:bg-gray-300 transition"><ArrowLeft/></button>
          <span className="text-gray-600 font-medium">{flashcards.length > 0 ? currentCard + 1 : 0} / {flashcards.length}</span>
          <button onClick={handleNext} className="p-3 rounded-full bg-gray-200 hover:bg-gray-300 transition"><ArrowRight/></button>
        </div>
      </div>
    </div>
  );
}

function FeynmanStep({ concept }) {
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  useEffect(() => {
    setMessages([{ sender: 'ai', text: `Hi! I'm ready to learn. Can you explain "${concept}" to me in simple terms?` }]);
  }, [concept]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!userInput.trim() || isTyping) return;

    const newUserMessage = { sender: 'user', text: userInput };
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    setUserInput('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:8080/api/learning/feynman-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conceptText: concept, messages: updatedMessages }),
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
    } catch (error) {
      console.error("Failed to get Feynman response:", error);
      setMessages(prev => [...prev, { sender: 'ai', text: "Oops, I got a little confused. Can you try explaining that again?" }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg flex flex-col h-[70vh]">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
        <MessageCircle className="mr-3 text-indigo-500"/> Teach to Learn
      </h2>
      <p className="mt-2 text-gray-600 mb-4">If you can't explain it simply, you don't understand it well enough. Teach our AI students.</p>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-indigo-500 text-white' : 'bg-gray-200 text-gray-800'}`}>
              <p>{msg.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start"><div className="px-4 py-2 rounded-2xl bg-gray-200 text-gray-500"><span className="animate-pulse">...</span></div></div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="mt-4 flex items-center">
        <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} placeholder="Explain it here..." className="flex-grow p-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-indigo-500" />
        <button type="submit" className="px-4 py-3 bg-indigo-600 text-white rounded-r-lg hover:bg-indigo-700 disabled:bg-indigo-300" disabled={isTyping}><Send className="h-5 w-5"/></button>
      </form>
    </div>
  );
}

function QuizStep({ concept, onRestart }) {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:8080/api/learning/quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ conceptText: concept }),
        });
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        const shuffledData = data.map(q => ({...q, options: q.options.sort(() => Math.random() - 0.5)}));
        setQuestions(shuffledData);
      } catch (error) {
        console.error("Failed to fetch quiz:", error);
        setError("Could not generate a quiz from the server.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchQuiz();
  }, [concept]);

  const handleAnswerClick = (option) => {
    if (selectedAnswer) return;

    setSelectedAnswer(option);
    if (option === questions[currentQuestion].answer) {
      setScore(score + 1);
    }

    setTimeout(() => {
      const nextQuestion = currentQuestion + 1;
      if (nextQuestion < questions.length) {
        setCurrentQuestion(nextQuestion);
      } else {
        setShowScore(true);
      }
      setSelectedAnswer(null);
    }, 1500);
  };

  const getButtonClass = (option) => {
    if (!selectedAnswer) return 'bg-white hover:bg-gray-100';
    if (option === questions[currentQuestion].answer) return 'bg-green-200 border-green-500';
    if (option === selectedAnswer && option !== questions[currentQuestion].answer) return 'bg-red-200 border-red-500';
    return 'bg-white opacity-50';
  }

  if (isLoading) {
    return <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg flex items-center justify-center h-80"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div><p className="ml-4 text-gray-600">Generating your quiz...</p></div>;
  }
  
  if (error) {
    return <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg"><div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg"><p className="font-bold">Error</p><p>{error}</p></div></div>;
  }

  if (showScore) {
    return (
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg text-center">
        <h2 className="text-3xl font-bold text-gray-900">Quiz Complete!</h2>
        <p className="mt-4 text-xl text-gray-600">You scored <span className="font-bold text-indigo-600">{score}</span> out of <span className="font-bold">{questions.length}</span></p>
        <button onClick={onRestart} className="mt-8 inline-flex items-center px-6 py-3 border border-transparent text-lg font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
          <RotateCw className="mr-2 h-5 w-5"/> Start Over
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 flex items-center">
        <Repeat className="mr-3 text-indigo-500"/> Test Your Knowledge
      </h2>
      <div className="mt-4">
        <p className="text-gray-600">Question {currentQuestion + 1} of {questions.length}</p>
        <h3 className="text-xl font-semibold mt-2">{questions[currentQuestion]?.question}</h3>
      </div>
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {questions[currentQuestion]?.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerClick(option)}
            disabled={!!selectedAnswer}
            className={`w-full p-4 border-2 rounded-lg text-left transition ${getButtonClass(option)}`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
