import { useState, useEffect } from 'react';
import { Search, ChevronLeft, Dumbbell, Timer, List, CheckCircle, Circle, Clock, Bell, Trash2 } from 'lucide-react';
import { EXERCISES, Exercise, ExerciseCategory } from './data/exercises';

interface SavedSession {
  id: string;
  exercise: Exercise;
  value: number;
  completed: boolean;
}

const CATEGORIES: (ExerciseCategory | 'All')[] = [
  'All', 'Chest', 'Legs', 'Triceps', 'Biceps', 'Abs', 'Back', 'Shoulders', 'Cardio', 'Full Body', 'Other'
];

function App() {
  const [view, setView] = useState<'hero' | 'exercises' | 'workout'>('hero');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'All'>('All');
  
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [inputValue, setInputValue] = useState<string>('');
  
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);
  const [scheduledTime, setScheduledTime] = useState<string>('');
  const [hasReminded, setHasReminded] = useState<boolean>(false);
  const [showReminderAlert, setShowReminderAlert] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  useEffect(() => {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem('fitnessApp_date');
    
    if (storedDate !== today) {
      localStorage.setItem('fitnessApp_date', today);
      localStorage.removeItem('fitnessApp_sessions');
      localStorage.removeItem('fitnessApp_time');
      localStorage.removeItem('fitnessApp_reminded');
    } else {
      const storedSessions = localStorage.getItem('fitnessApp_sessions');
      if (storedSessions) setSavedSessions(JSON.parse(storedSessions));
      
      const storedTime = localStorage.getItem('fitnessApp_time');
      if (storedTime) setScheduledTime(storedTime);
      
      const storedReminded = localStorage.getItem('fitnessApp_reminded');
      if (storedReminded) setHasReminded(storedReminded === 'true');
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('fitnessApp_sessions', JSON.stringify(savedSessions));
    localStorage.setItem('fitnessApp_time', scheduledTime);
    localStorage.setItem('fitnessApp_reminded', hasReminded.toString());
  }, [savedSessions, scheduledTime, hasReminded, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;

    const interval = setInterval(() => {
      const now = new Date();
      const today = now.toDateString();
      const storedDate = localStorage.getItem('fitnessApp_date');

      // Reset check (12 AM refresh)
      if (storedDate !== today) {
        setSavedSessions([]);
        setScheduledTime('');
        setHasReminded(false);
        localStorage.setItem('fitnessApp_date', today);
        return;
      }

      // Reminder check
      if (scheduledTime && !hasReminded) {
        const currentHours = now.getHours().toString().padStart(2, '0');
        const currentMinutes = now.getMinutes().toString().padStart(2, '0');
        const currentTimeString = `${currentHours}:${currentMinutes}`;

        if (currentTimeString === scheduledTime) {
          setShowReminderAlert(true);
          setHasReminded(true);
        }
      }
    }, 1000 * 30); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [isInitialized, scheduledTime, hasReminded]);

  const filteredExercises = EXERCISES.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || ex.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleStart = () => setView('exercises');

  const handleExerciseClick = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setInputValue('');
  };

  const closeDialog = () => {
    setSelectedExercise(null);
    setInputValue('');
  };

  const handleSave = () => {
    if (selectedExercise && inputValue) {
      setSavedSessions([
        ...savedSessions,
        {
          id: Date.now().toString(),
          exercise: selectedExercise,
          value: Number(inputValue),
          completed: false
        }
      ]);
      closeDialog();
      setView('workout');
    }
  };

  const toggleSessionCompletion = (index: number) => {
    const newSessions = [...savedSessions];
    newSessions[index].completed = !newSessions[index].completed;
    setSavedSessions(newSessions);
  };

  const removeSession = (index: number) => {
    const newSessions = [...savedSessions];
    newSessions.splice(index, 1);
    setSavedSessions(newSessions);
  };

  const getCategoryIcon = (category: ExerciseCategory | 'All') => {
    switch (category) {
      case 'Chest': return <Dumbbell size="1em" />;
      case 'Legs': return '🦵';
      case 'Triceps': return '💪';
      case 'Biceps': return '💪';
      case 'Abs': return '🍫';
      case 'Back': return '🔙';
      case 'Shoulders': return '🦍';
      case 'Cardio': return '🏃';
      case 'Full Body': return '🔥';
      case 'Other': return '~';
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#1C39BB] selection:text-white flex flex-col">
      {/* --- HERO VIEW --- */}
      {view === 'hero' && (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 relative overflow-hidden text-center bg-gradient-to-b from-[#0a0a0a] to-[#0f0f0f]">
          <h1 className="text-6xl md:text-8xl font-extrabold leading-[0.9] mb-4 uppercase">
            Build<br />Yourself<br /><span className="text-[#2ECC71] italic">With Us!</span>
          </h1>
          
          <p className="text-zinc-500 text-sm md:text-base mb-8 max-w-sm md:max-w-md">
            Transform your physique with our library of 100+ professional exercises and real-time tracking.
          </p>
          
          <button
            onClick={handleStart}
            className="bg-gradient-to-br from-[#1C39BB] to-[#2ECC71] px-8 py-4 rounded-full font-bold text-white uppercase tracking-widest text-sm hover:opacity-90 transition-opacity"
          >
            Let's Start
          </button>
        </div>
      )}

      {/* --- MAIN APP VIEW (EXERCISES & DIARY) --- */}
      {(view === 'exercises' || view === 'workout') && (
        <div className="flex-1 flex flex-col bg-[#0d0d0d] p-4 md:p-8 min-h-screen relative">
          <div className="max-w-6xl mx-auto w-full flex flex-col flex-1">
            
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={() => setView('hero')}
                className="w-10 h-10 flex items-center justify-center bg-[#1a1a1a] border border-[#2a2a2a] rounded-full hover:bg-zinc-800 transition-colors text-zinc-300"
                aria-label="Go back"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-xl md:text-2xl font-black tracking-tighter uppercase">
                GRIT. <span className="text-zinc-500 font-medium tracking-normal">/ {view === 'exercises' ? 'Exercises' : 'Your Diary'}</span>
              </h2>
            </div>

            {/* Tabs */}
            <div className="flex p-1 bg-[#121212] border border-[#333] rounded-xl mb-8">
              <button
                onClick={() => setView('exercises')}
                className={`flex-1 py-4 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-lg transition-all ${
                  view === 'exercises' 
                    ? 'bg-gradient-to-r from-[#1C39BB] to-[#2ECC71] text-white shadow-lg' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                }`}
              >
                Exercises
              </button>
              <button
                onClick={() => setView('workout')}
                className={`flex-1 py-4 text-[10px] md:text-xs font-bold uppercase tracking-widest rounded-lg transition-all relative ${
                  view === 'workout' 
                    ? 'bg-gradient-to-r from-[#1C39BB] to-[#2ECC71] text-white shadow-lg' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
                }`}
              >
                Your Diary
                {savedSessions.length > 0 && (
                  <span className={`ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] ${
                    view === 'workout' ? 'bg-black/20 text-white' : 'bg-[#2ECC71]/20 text-[#2ECC71]'
                  }`}>
                    {savedSessions.length}
                  </span>
                )}
              </button>
            </div>

            {/* Exercises Content */}
            {view === 'exercises' && (
              <div className="flex-1">
                {/* Search Bar & Filters */}
                <div className="mb-8">
                  <div className="relative mb-4 group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Search className="text-zinc-500 group-focus-within:text-[#1C39BB] transition-colors" size={20} />
                    </div>
                    <input
                      type="text"
                      placeholder="SEARCH UR EXERCISES"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-[#121212] border border-[#333] rounded-xl pl-12 pr-4 py-4 text-sm text-zinc-300 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all uppercase tracking-wider"
                    />
                  </div>

                  {/* Categories Scrollable Row */}
                  <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 flex items-center gap-1.5 rounded-full whitespace-nowrap text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all ${
                          selectedCategory === cat 
                            ? 'bg-gradient-to-r from-[#1C39BB] to-[#4b66df] text-white border border-transparent shadow-[0_0_15px_-5px_rgba(28,57,187,0.5)]' 
                            : 'bg-[#1a1a1a] text-zinc-400 border border-[#2a2a2a] hover:border-[#4a4a4a] hover:text-zinc-200'
                        }`}
                      >
                        <span className="text-sm">{getCategoryIcon(cat)}</span>
                        <span>{cat}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Exercise Grid (Elegant Dark Cards) */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-20">
                  {filteredExercises.map((exercise) => (
                    <button
                      key={exercise.id}
                      onClick={() => handleExerciseClick(exercise)}
                      className="bg-[#1a1a1a] border border-[#2a2a2a] p-4 rounded-xl hover:border-l-4 hover:border-l-[#1C39BB] transition-all text-left flex flex-col group relative overflow-hidden"
                    >
                      <div className="h-20 sm:h-24 w-full bg-zinc-900 rounded-lg mb-3 flex items-center justify-center text-zinc-500 group-hover:text-[#2ECC71] transition-colors relative overflow-hidden">
                        <div className="flex items-center justify-center text-4xl opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300">
                           {getCategoryIcon(exercise.category)}
                        </div>
                      </div>
                      <div className="font-bold text-sm bg-gradient-to-r from-[#1C39BB] to-[#2ECC71] text-transparent bg-clip-text truncate w-full">{exercise.name}</div>
                      <div className="text-[9px] sm:text-[10px] text-zinc-500 flex justify-between uppercase mt-1 w-full">
                        <span>{exercise.type === 'reps' ? 'Reps' : 'Time'}</span>
                        <span className="text-[#1C39BB] font-semibold">{exercise.category}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {filteredExercises.length === 0 && (
                  <div className="mt-8 p-8 rounded-xl bg-zinc-900/50 border border-dashed border-zinc-800 text-center">
                    <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">No exercises found.</span>
                  </div>
                )}
              </div>
            )}

            {/* Workout Content */}
            {view === 'workout' && (
              <div className="max-w-4xl mx-auto w-full flex-1">
                
                {/* Schedule Reminder Card */}
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-4 md:p-6 rounded-xl mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                    <Clock size={64} />
                  </div>
                  <div className="relative z-10 flex items-center gap-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#1C39BB]/20 text-[#4b66df]">
                      <Bell size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm md:text-base font-bold text-white uppercase tracking-widest">Workout Reminder</h4>
                      <p className="text-[10px] text-zinc-500 uppercase mt-1 tracking-widest">Diary resets every day at 12 AM</p>
                    </div>
                  </div>
                  <input 
                    type="time" 
                    value={scheduledTime}
                    onChange={(e) => {
                       setScheduledTime(e.target.value);
                       setHasReminded(false);
                    }}
                    className="relative z-10 bg-[#121212] border border-[#333] rounded-xl px-4 py-3 text-sm md:text-base text-white focus:outline-none focus:border-[#2ECC71] focus:ring-1 focus:ring-[#2ECC71] transition-all cursor-pointer font-bold tracking-widest uppercase w-full sm:w-auto text-center"
                    style={{ colorScheme: 'dark' }}
                  />
                </div>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs text-zinc-500 font-bold tracking-widest uppercase pl-1">Your Selected Plan</h3>
                  <button
                    onClick={() => setView('exercises')}
                    className="text-[10px] uppercase tracking-widest font-bold px-4 py-2 bg-gradient-to-br from-[#1C39BB] to-[#2ECC71] rounded-lg hover:opacity-90 transition-opacity text-white shadow-lg"
                  >
                    + Add More
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {savedSessions.length === 0 ? (
                    <div className="p-8 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] text-center flex flex-col items-center gap-2">
                       <List className="text-zinc-600" size={32} />
                       <span className="text-xs text-zinc-500 tracking-widest uppercase font-bold mt-2">
                         Your diary is empty
                       </span>
                    </div>
                  ) : (
                    savedSessions.map((session, index) => (
                      <div
                        key={session.id}
                        className="bg-[#1a1a1a] border border-[#2a2a2a] p-4 rounded-xl flex items-center gap-4 group hover:border-[#333] transition-colors"
                      >
                        {/* Checkbox Tick Option on Left */}
                        <button 
                          onClick={() => toggleSessionCompletion(index)}
                          className="flex items-center justify-center w-8 h-8 rounded-full focus:outline-none focus:ring-2 focus:ring-[#2ECC71]/50 focus:ring-offset-2 focus:ring-offset-[#1a1a1a]"
                        >
                          {session.completed ? (
                            <CheckCircle className="text-[#2ECC71]" size={28} />
                          ) : (
                            <Circle className="text-zinc-600 group-hover:text-zinc-400 transition-colors" size={28} />
                          )}
                        </button>
                        
                        {/* 2 Lines of info */}
                        <div className="flex-1 flex flex-col justify-center">
                          <div className={`font-bold text-sm sm:text-base uppercase tracking-wide transition-colors ${session.completed ? 'line-through text-zinc-600' : 'bg-gradient-to-r from-[#1C39BB] to-[#2ECC71] text-transparent bg-clip-text'}`}>
                            {session.exercise.name}
                          </div>
                          <div className={`text-[10px] sm:text-xs uppercase tracking-widest font-semibold mt-1 flex items-center gap-2 ${session.completed ? 'text-zinc-700' : 'text-[#1C39BB]'}`}>
                            <span>{session.value} {session.exercise.type === 'reps' ? 'REPS' : 'MINS'}</span>
                            <span className="w-1 h-1 rounded-full bg-zinc-700 block"></span>
                            <span className={session.completed ? 'text-zinc-700' : 'text-zinc-400'}>{session.exercise.category}</span>
                          </div>
                        </div>

                        {/* Remove button */}
                        <button
                          onClick={() => removeSession(index)}
                          className="p-2 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 outline-none"
                          aria-label="Remove session"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
            
          </div>
        </div>
      )}

      {/* --- EXERCISE DIALOG --- */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] w-full max-w-sm rounded-2xl p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="text-[10px] uppercase tracking-widest text-[#1C39BB] font-bold">
                Configure Set
              </div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-500 bg-zinc-900 px-2 py-1 rounded">
                {selectedExercise.category}
              </div>
            </div>

            <h3 className="text-xl font-bold uppercase mb-6 bg-gradient-to-r from-[#1C39BB] to-[#2ECC71] text-transparent bg-clip-text">{selectedExercise.name}</h3>

            <div className="flex flex-col gap-4">
              <div>
                <label className="text-[10px] text-zinc-400 block mb-1 uppercase tracking-widest font-bold">
                  {selectedExercise.type === 'reps' ? 'Goal (Reps Count)' : 'Goal (Duration Mins)'}
                </label>
                
                <input
                  type="number"
                  min={1}
                  max={selectedExercise.type === 'reps' ? 1000 : 3600}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={`MIN: 1 - MAX: ${selectedExercise.type === 'reps' ? 1000 : 3600}`}
                  className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-base focus:outline-none focus:border-[#2ECC71] focus:ring-1 focus:ring-[#2ECC71] text-white placeholder:text-zinc-600 transition-all"
                  autoFocus
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={closeDialog}
                  className="w-1/3 py-3.5 bg-zinc-800 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-widest hover:bg-zinc-700 transition-colors text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={!inputValue || Number(inputValue) < 1 || Number(inputValue) > (selectedExercise.type === 'reps' ? 1000 : 3600)}
                  className="w-2/3 py-3.5 bg-gradient-to-br from-[#1C39BB] to-[#2ECC71] rounded-lg text-[10px] sm:text-xs font-bold text-white uppercase tracking-widest hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  Save & View
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* --- REMINDER MODAL --- */}
      {showReminderAlert && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1a1a1a] border border-[#2ECC71] w-full max-w-sm rounded-3xl p-8 shadow-[0_0_50px_-12px_rgba(46,204,113,0.5)] text-center animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-gradient-to-br from-[#1C39BB] to-[#2ECC71] text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl animate-bounce">
              <Bell size={36} />
            </div>
            <h3 className="text-2xl font-black uppercase mb-2 text-white tracking-tighter">Time to Train!</h3>
            <p className="text-zinc-400 mb-8 text-[11px] md:text-xs uppercase tracking-widest font-bold">Your scheduled workout time has arrived.</p>
            <button 
              onClick={() => setShowReminderAlert(false)}
              className="w-full py-4 bg-white text-black rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-200 transition-colors shadow-lg"
            >
              Let's Go!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
