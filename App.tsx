import React, { useState, useCallback, FormEvent } from 'react';
import { fetchSalaryData } from './services/geminiService';
import { submitLead } from './services/leadService';
import type { SalaryData } from './types';
import Header from './components/Header';
import SalaryResult from './components/SalaryResult';
import LoadingSpinner from './components/LoadingSpinner';

const App: React.FC = () => {
  const [jobTitle, setJobTitle] = useState<string>('Digital Marketing Manager');
  const [experience, setExperience] = useState<number>(5);
  const [city, setCity] = useState<string>('Kochi');
  const [salaryData, setSalaryData] = useState<SalaryData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [showLeadForm, setShowLeadForm] = useState<boolean>(false);
  const [userName, setUserName] = useState<string>('');
  const [userPhone, setUserPhone] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);


  const handleCalculateSalary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSalaryData(null);
    setShowResult(false);
    setShowLeadForm(false);
    if (!jobTitle.trim() || !city.trim()) {
        setError("Job title and city are required.");
        setIsLoading(false);
        return;
    }
    try {
      const data = await fetchSalaryData(jobTitle, experience, city);
      setSalaryData(data);
      setShowLeadForm(true); // Show form after getting data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [jobTitle, experience, city]);

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!userName.trim() || !userPhone.trim()) {
        setFormError("Name and phone number are required.");
        return;
    }
    // Basic phone validation
    if (!/^\d{10}$/.test(userPhone)) {
        setFormError("Please enter a valid 10-digit phone number.");
        return;
    }

    setIsSubmitting(true);
    try {
        // Send data to Google Sheet
        await submitLead({
            name: userName,
            phone: userPhone,
            jobTitle,
            experience,
            city,
        });
        
        setShowLeadForm(false);
        setShowResult(true);

    } catch (err) {
        setFormError(err instanceof Error ? err.message : 'Could not submit details.');
    } finally {
        setIsSubmitting(false);
    }
  };


  const renderLeadForm = () => (
    <div className="w-full text-center p-6 bg-black/20 rounded-lg animate-fade-in">
        <h3 className="text-xl font-bold text-white mb-4">Unlock Your Salary Estimate</h3>
        <p className="text-gray-400 mb-6">Please provide your details to view the result.</p>
        <form onSubmit={handleLeadSubmit} className="space-y-4">
            <input
                type="text"
                placeholder="Your Name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-gray-700/50 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition duration-200"
                required
                disabled={isSubmitting}
            />
            <input
                type="tel"
                placeholder="10-Digit Phone Number"
                value={userPhone}
                onChange={(e) => setUserPhone(e.target.value)}
                className="w-full bg-gray-700/50 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition duration-200"
                required
                pattern="\d{10}"
                disabled={isSubmitting}
            />
             {formError && <p className="text-red-400 text-sm">{formError}</p>}
            <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:bg-blue-800 disabled:cursor-wait"
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Submitting...' : 'See Salary'}
            </button>
        </form>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 to-slate-800 text-white flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          <Header />

          <div className="space-y-8 mt-8">
            {/* Job Title Input */}
            <div>
              <label htmlFor="jobTitle" className="block text-sm font-medium text-gray-300 mb-2">
                Job Title
              </label>
              <input
                id="jobTitle"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Software Engineer"
                className="w-full bg-gray-700/50 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition duration-200"
                disabled={isLoading}
              />
            </div>

            {/* Experience Slider */}
            <div>
              <label htmlFor="experience" className="block text-sm font-medium text-gray-300 mb-2">
                Years of Experience: <span className="font-bold text-blue-400">{experience}</span>
              </label>
              <input
                id="experience"
                type="range"
                min="0"
                max="20"
                value={experience}
                onChange={(e) => setExperience(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg accent-blue-500"
                disabled={isLoading}
              />
            </div>

            {/* City Input */}
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-300 mb-2">
                City
              </label>
               <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Bangalore"
                className="w-full bg-gray-700/50 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition duration-200"
                disabled={isLoading}
              />
            </div>

            {/* Action Button */}
            <div>
              <button
                onClick={handleCalculateSalary}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-500/50"
              >
                {isLoading ? 'Calculating...' : 'Calculate Salary'}
              </button>
            </div>
          </div>

          <div className="mt-8 min-h-[150px] flex items-center justify-center">
            {isLoading && <LoadingSpinner />}
            {error && <div className="text-red-400 bg-red-900/50 p-4 rounded-lg text-center">{error}</div>}
            
            {showLeadForm && !isLoading && renderLeadForm()}

            {showResult && salaryData && !isLoading && <SalaryResult salaryData={salaryData} />}

            {!isLoading && !error && !salaryData && !showLeadForm && (
                 <div className="text-center text-gray-400">
                    <p>Enter your job title, experience, and city to estimate your salary.</p>
                </div>
            )}
          </div>
        </div>
        <footer className="text-center mt-6 text-gray-500 text-xs">
          <p>Powered by Google Gemini. All salary figures are estimates and may vary.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;