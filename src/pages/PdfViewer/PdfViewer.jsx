import { useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import useDictionary from "../../hooks/useDictionary";
import {
  FaFileUpload,
  FaChevronLeft,
  FaChevronRight,
  FaPlay,
  FaTimes,
} from "react-icons/fa";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { motion, AnimatePresence } from "framer-motion";

// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PdfViewer = () => {
  const [file, setFile] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);

  // Dictionary Hook
  const { wordData, banglaMeaning, loading, error, fetchWordData, clearData } =
    useDictionary();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState("");

  const onFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPageNumber(1);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const changePage = (offset) => {
    setPageNumber((prevPageNumber) => prevPageNumber + offset);
  };

  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);

  // Text Selection Handler
  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();

    if (text && text.length > 1 && text.split(" ").length <= 3) {
      // Clean the word (remove punctuation)
      const cleanWord = text.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "");
      if (cleanWord) {
        setSelectedWord(cleanWord);
        setModalOpen(true);
        fetchWordData(cleanWord.toLowerCase());
      }
    }
  }, [fetchWordData]);

  const closeModal = () => {
    setModalOpen(false);
    clearData();
    setSelectedWord("");
    window.getSelection().removeAllRanges();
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

  return (
    <div
      className="min-h-[calc(100vh-6rem)] flex flex-col items-center py-8 animate-fade-in"
      onMouseUp={handleTextSelection}
    >
      {/* Controls */}
      <div className="w-full max-w-4xl px-4 mb-6 flex flex-wrap gap-4 justify-between items-center z-10 relative">
        <div className="flex items-center gap-4">
          <label className="btn btn-primary bg-gradient-to-r from-indigo-600 to-violet-600 border-none hover:from-indigo-700 hover:to-violet-700 text-white gap-2 rounded-full shadow-lg transform hover:-translate-y-0.5 transition-all">
            <FaFileUpload /> Open PDF
            <input
              type="file"
              accept=".pdf"
              onChange={onFileChange}
              className="hidden"
            />
          </label>

          {file && (
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-4 py-2 rounded-full shadow-sm border border-white/50">
              <button
                disabled={pageNumber <= 1}
                onClick={previousPage}
                className="btn btn-circle btn-sm btn-ghost hover:bg-indigo-50 text-indigo-600"
              >
                <FaChevronLeft />
              </button>
              <span className="font-mono font-medium text-gray-700">
                {pageNumber} / {numPages || "--"}
              </span>
              <button
                disabled={pageNumber >= numPages}
                onClick={nextPage}
                className="btn btn-circle btn-sm btn-ghost hover:bg-indigo-50 text-indigo-600"
              >
                <FaChevronRight />
              </button>
            </div>
          )}
        </div>

        {file && (
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-white/50">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.1))}
              className="btn btn-sm btn-ghost hover:bg-indigo-50 text-gray-600"
            >
              -
            </button>
            <span className="text-sm font-bold text-indigo-600 w-12 text-center">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale((s) => Math.min(2.0, s + 0.1))}
              className="btn btn-sm btn-ghost hover:bg-indigo-50 text-gray-600"
            >
              +
            </button>
          </div>
        )}
      </div>

      {/* PDF Document */}
      <div className="w-full flex justify-center px-4 overflow-auto pb-20">
        {file ? (
          <div className="shadow-2xl border border-white/20 rounded-xl overflow-hidden animate-slide-in">
            <Document
              file={file}
              onLoadSuccess={onDocumentLoadSuccess}
              loading={
                <div className="flex flex-col items-center gap-3 p-10">
                  <div className="loading loading-dots loading-lg text-indigo-500"></div>
                  <span className="text-indigo-400 font-medium">
                    Loading Document...
                  </span>
                </div>
              }
              className="flex justify-center"
            >
              <Page
                pageNumber={pageNumber}
                scale={scale}
                renderTextLayer={true}
                renderAnnotationLayer={true}
                className="bg-white"
              />
            </Document>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-80 text-gray-400 border-2 border-dashed border-indigo-200 rounded-3xl w-full max-w-2xl bg-white/30 backdrop-blur-sm p-10 text-center animate-fade-in">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
              <FaFileUpload className="text-3xl text-indigo-300" />
            </div>
            <h3 className="text-2xl font-bold text-gray-600 mb-2">
              No Document Selected
            </h3>
            <p className="text-gray-500 max-w-md">
              Upload a PDF file to start reading. Select any word to instantly
              reveal its meaning with Gemini AI.
            </p>
          </div>
        )}
      </div>

      {/* Definition Modal (Reused Design) */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-md flex justify-center items-center z-[100] p-4 animate-fade-in"
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div
            className="relative bg-white/90 backdrop-blur-xl p-0 rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden animate-slide-in border border-white/50"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* Header */}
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
                    "{selectedWord}"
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

                  {/* Footer */}
                  {wordData && (
                    <div className="bg-gray-50 p-4 text-center border-t border-gray-100 mt-8">
                      <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
                        Powered by{" "}
                        <span className="font-bold text-indigo-400">
                          Gemini AI
                        </span>
                      </p>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfViewer;
