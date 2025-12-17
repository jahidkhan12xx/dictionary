import { useState, useRef, useEffect } from "react";
import {
  FaPlay,
  FaMicrophone,
  FaMicrophoneSlash,
  FaFileUpload,
  FaTimes,
  FaSearch,
  FaRedo,
} from "react-icons/fa";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import mammoth from "mammoth"; // For DOC/DOCX
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import workerURL from "pdfjs-dist/build/pdf.worker.mjs?url";
import useDictionary from "../../hooks/useDictionary";
import { motion, AnimatePresence } from "framer-motion";

// PDF.js Worker setup
GlobalWorkerOptions.workerSrc = workerURL;

const Home = () => {
  const [text, setText] = useState("");
  const [words, setWords] = useState([]);
  const [clickedWord, setClickedWord] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const { transcript, listening, resetTranscript } = useSpeechRecognition();
  const savedText = useRef("");
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  console.log("API Key:", apiKey); // check if it's showing

  // Custom Hook
  const { wordData, banglaMeaning, loading, error, fetchWordData, clearData } =
    useDictionary();

  useEffect(() => {
    if (listening && transcript) {
      const prefix = savedText.current ? savedText.current + " " : "";
      setText(prefix + transcript);
    }
  }, [transcript, listening]);

  // ---------------- FILE UPLOAD -----------------
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Reset everything
    resetAll();

    const extension = file.name.split(".").pop().toLowerCase();

    // TXT FILE
    if (extension === "txt") {
      const reader = new FileReader();
      reader.onload = () => setText(reader.result);
      reader.readAsText(file);
      return;
    }

    // PDF FILE
    if (extension === "pdf") {
      try {
        const pdf = await getDocument(URL.createObjectURL(file)).promise;
        let fullText = "";
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          fullText += content.items.map((t) => t.str).join(" ") + "\n";
        }
        setText(fullText);
        return;
      } catch (err) {
        alert("PDF parsing failed.");
        return;
      }
    }

    // DOC/DOCX FILE
    if (extension === "doc" || extension === "docx") {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setText(result.value);
      } catch (err) {
        alert("DOC/DOCX parsing failed.");
      }
      return;
    }

    alert("Unsupported file type!");
  };
  // -----------------------------------------------

  const clickFun = (item) => {
    // Basic cleaning of punctuation
    const cleanWord = item.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "");
    if (!cleanWord) return;

    setClickedWord(cleanWord);
    setModalOpen(true);
    fetchWordData(cleanWord.toLowerCase());
  };

  const startListening = () => {
    savedText.current = text;
    resetTranscript();
    SpeechRecognition.startListening({ continuous: true });
  };

  const submitText = (e) => {
    e.preventDefault();
    SpeechRecognition.stopListening();

    const arr = text
      .trim()
      .split(/\s+/)
      .filter((w) => w !== "");
    setWords(arr);

    setText("");
    resetTranscript();
    savedText.current = "";
  };

  const pronounceWord = (word, audioUrl) => {
    if (audioUrl) {
      new Audio(audioUrl).play();
    } else {
      const u = new SpeechSynthesisUtterance(word);
      u.rate = 0.8;
      window.speechSynthesis.speak(u);
    }
  };

  const resetAll = () => {
    setText("");
    setWords([]);
    setClickedWord("");
    clearData();
    savedText.current = "";
    resetTranscript();
  };

  const closeModal = () => {
    setModalOpen(false);
    setClickedWord("");
    clearData();
  };

  return (
    <div className="max-w-5xl mx-auto pb-12 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center py-16">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent drop-shadow-sm">
          Dictionary Assistant
        </h1>
        <p className="text-gray-500 text-xl font-light max-w-2xl mx-auto leading-relaxed">
          Experience the future of words. Upload documents, speak, or type to
          explore definitions with{" "}
          <span className="text-indigo-600 font-semibold">AI-powered</span>{" "}
          precision.
        </p>
      </div>

      <div
        className="card glass-panel p-1 rounded-3xl mx-4 animate-fade-in"
        style={{ animationDelay: "0.1s" }}
      >
        <div className="bg-white/50 rounded-[22px] p-6 md:p-10">
          <form onSubmit={submitText} className="space-y-8">
            {/* Input Controls */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="flex items-center w-full md:w-auto relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full blur opacity-30 group-hover:opacity-100 transition duration-500"></div>
                <label
                  htmlFor="file-upload"
                  className="relative btn bg-white hover:bg-gray-50 text-gray-800 border-none w-full md:w-auto gap-3 rounded-full px-6 shadow-sm normal-case font-medium"
                >
                  <FaFileUpload className="text-indigo-500 text-lg" />
                  <span>Upload Document</span>
                </label>
                <input
                  id="file-upload"
                  type="file"
                  accept=".pdf,.txt,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={
                    listening ? SpeechRecognition.stopListening : startListening
                  }
                  className={`btn btn-circle btn-lg transition-all duration-300 border-none shadow-lg ${
                    listening
                      ? "bg-rose-500 hover:bg-rose-600 text-white animate-pulse"
                      : "bg-white hover:bg-gray-50 text-indigo-600"
                  }`}
                  title={listening ? "Stop Listening" : "Start Listening"}
                >
                  {listening ? (
                    <FaMicrophoneSlash className="text-2xl" />
                  ) : (
                    <FaMicrophone className="text-2xl" />
                  )}
                </button>
              </div>
            </div>

            {/* Text Area */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste your text here to begin..."
                className="relative textarea textarea-ghost w-full h-52 text-lg leading-relaxed p-6 rounded-2xl bg-white/80 focus:bg-white placeholder:text-gray-400 focus:outline-none resize-none shadow-inner"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end items-center">
              <button
                type="button"
                className="btn btn-ghost hover:bg-gray-100 rounded-full gap-2 text-gray-500"
                onClick={resetAll}
              >
                <FaRedo className="text-sm" /> Reset
              </button>
              <button
                type="submit"
                className="btn btn-primary bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 border-none rounded-full px-10 py-3 h-auto text-lg font-medium shadow-indigo-200 shadow-xl transform transition hover:-translate-y-1"
              >
                <FaSearch className="text-sm" /> Analyze
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Words Display */}
      {words.length > 0 && (
        <div
          className="mt-16 mx-4 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
            <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></div>
            Interactive Text
          </h3>
          <div className="flex flex-wrap gap-x-1.5 gap-y-2 leading-loose bg-white p-8 rounded-3xl shadow-xl shadow-gray-100 border border-white">
            {words.map((item, index) => (
              <span
                key={index}
                onClick={() => clickFun(item)}
                className={`cursor-pointer px-1.5 py-0.5 rounded-lg transition-all duration-200 select-none text-lg ${
                  clickedWord ===
                  item.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "")
                    ? "bg-indigo-600 text-white shadow-md transform scale-105"
                    : "text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
                }`}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-md flex justify-center items-center z-[100] p-4 animate-fade-in"
          onClick={closeModal}
        >
          <div
            className="relative bg-white/90 backdrop-blur-xl p-0 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-slide-in border border-white/50"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-5 flex justify-between items-center border-b border-indigo-100/50">
              <span className="text-sm font-bold text-indigo-400 tracking-widest uppercase">
                Dictionary AI
              </span>
              <button
                className="btn btn-sm btn-circle btn-ghost text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                onClick={closeModal}
              >
                <FaTimes />
              </button>
            </div>

            <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 space-y-4">
                  <div className="loading loading-ring loading-lg text-indigo-500"></div>
                  <p className="text-indigo-400 font-medium animate-pulse">
                    Consulting Gemini AI...
                  </p>
                </div>
              ) : error ? (
                <div className="text-center py-10">
                  <p className="text-2xl text-gray-400 font-bold mb-2">
                    "{clickedWord}"
                  </p>
                  <p className="text-rose-500 bg-rose-50 px-4 py-2 rounded-full inline-block">
                    Definition not found
                  </p>
                </div>
              ) : wordData ? (
                <>
                  <div className="flex items-start justify-between gap-4 mb-8">
                    <div>
                      <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 to-violet-600 capitalize mb-2">
                        {wordData.word}
                      </h2>
                      <p className="text-gray-500 font-mono text-xl tracking-wide bg-gray-100 px-3 py-1 rounded-lg inline-block">
                        {wordData.phonetic}
                      </p>
                    </div>
                    {wordData.phonetics?.[0]?.audio && (
                      <button
                        onClick={() =>
                          pronounceWord(
                            wordData.word,
                            wordData.phonetics[0].audio
                          )
                        }
                        className="btn btn-circle btn-lg bg-indigo-600 hover:bg-indigo-700 text-white border-none shadow-lg shadow-indigo-200 group"
                      >
                        <FaPlay className="pl-1 group-hover:scale-110 transition-transform" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-8">
                    {/* Bangla Meaning Card */}
                    <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-6 rounded-2xl border border-orange-100 shadow-sm relative overflow-hidden group">
                      <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-200 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700"></div>
                      <p className="text-xs text-orange-600 font-bold uppercase tracking-widest mb-2">
                        Bangla Translation
                      </p>
                      <p className="text-3xl font-bold text-gray-800">
                        {banglaMeaning}
                      </p>
                    </div>

                    {/* Definitions */}
                    {wordData.meanings.map((m, i) => (
                      <div key={i} className="mb-6 last:mb-0">
                        <div className="flex items-center gap-3 mb-4">
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-bold capitalize">
                            {m.partOfSpeech}
                          </span>
                          <div className="h-px bg-gray-100 flex-grow"></div>
                        </div>
                        <ul className="space-y-4">
                          {m.definitions.slice(0, 3).map((d, j) => (
                            <li key={j} className="flex gap-3 text-gray-700">
                              <span className="text-indigo-400 text-lg mt-0.5">
                                •
                              </span>
                              <div>
                                <span className="text-lg leading-relaxed block text-gray-800">
                                  {d.definition}
                                </span>
                                {d.example && (
                                  <p className="mt-2 text-sm text-gray-500 italic bg-gray-50 px-3 py-2 rounded-lg border-l-2 border-gray-200">
                                    "{d.example}"
                                  </p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            {/* Footer */}
            {wordData && (
              <div className="bg-gray-50 p-4 text-center border-t border-gray-100">
                <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                  Powered by{" "}
                  <span className="font-bold text-indigo-400">Gemini AI</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
