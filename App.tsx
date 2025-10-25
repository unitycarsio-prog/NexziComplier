import React, { useState, useEffect, useRef } from 'react';
import EditorPanel from './components/EditorPanel';
import PreviewPanel from './components/PreviewPanel';
import Chatbot from './components/Chatbot';
import { useDebounce } from './hooks/useDebounce';
import { initialHtml, initialCss, initialJs } from './constants';

const App: React.FC = () => {
  const [html, setHtml] = useState<string>(initialHtml);
  const [css, setCss] = useState<string>(initialCss);
  const [js, setJs] = useState<string>(initialJs);
  const [srcDoc, setSrcDoc] = useState<string>('');
  const [autoRun, setAutoRun] = useState<boolean>(true);

  const debouncedHtml = useDebounce(html, 500);
  const debouncedCss = useDebounce(css, 500);
  const debouncedJs = useDebounce(js, 500);

  const [isResizing, setIsResizing] = useState(false);
  const editorPaneRef = useRef<HTMLDivElement>(null);
  const mainContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleMouseUp = () => {
    setIsResizing(false);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing || !editorPaneRef.current || !mainContainerRef.current) {
      return;
    }
    const containerRect = mainContainerRef.current.getBoundingClientRect();
    const isHorizontal = window.innerWidth >= 768; // Tailwind 'md' breakpoint

    if (isHorizontal) {
      let newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      if (newWidth < 15) newWidth = 15;
      if (newWidth > 85) newWidth = 85;
      editorPaneRef.current.style.width = `${newWidth}%`;
      editorPaneRef.current.style.height = 'auto';
    } else {
      let newHeight = ((e.clientY - containerRect.top) / containerRect.height) * 100;
      if (newHeight < 15) newHeight = 15;
      if (newHeight > 85) newHeight = 85;
      editorPaneRef.current.style.height = `${newHeight}%`;
      editorPaneRef.current.style.width = 'auto';
    }
  };
  
  const runCode = (codeHtml: string, codeCss: string, codeJs: string) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(codeHtml, 'text/html');

      // Remove any existing styles and scripts to avoid conflicts and external requests
      doc.querySelectorAll('style, link[rel="stylesheet"]').forEach(el => el.remove());
      doc.querySelectorAll('script').forEach(el => el.remove());
      
      // Add the new CSS
      const styleEl = doc.createElement('style');
      styleEl.textContent = codeCss;
      doc.head.appendChild(styleEl);

      // Add the new JS
      const scriptEl = doc.createElement('script');
      scriptEl.textContent = codeJs;
      doc.body.appendChild(scriptEl);

      setSrcDoc(doc.documentElement.outerHTML);
    } catch (error) {
      console.error("Error creating srcDoc:", error);
      setSrcDoc(`<html><body><h1>Error compiling code</h1><pre>${String(error)}</pre></body></html>`);
    }
  };

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);


  useEffect(() => {
    if (autoRun) {
        const timeout = setTimeout(() => {
            runCode(debouncedHtml, debouncedCss, debouncedJs);
        }, 250);
        return () => clearTimeout(timeout);
    }
  }, [debouncedHtml, debouncedCss, debouncedJs, autoRun]);

  useEffect(() => {
    runCode(initialHtml, initialCss, initialJs);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-100 text-gray-800 font-sans">
      <header className="flex-shrink-0 bg-white border-b border-gray-200 flex items-center justify-between px-4 py-2 select-none">
          <div className="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 21v-2a2 2 0 00-2-2H5a2 2 0 00-2 2v2" />
              </svg>
              <div>
                <h1 className="text-lg font-bold text-gray-800">NexziCompiler</h1>
                <p className="text-xs text-gray-500">by Shashwat Ranjan Jha</p>
              </div>
          </div>
          <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <label htmlFor="autorun" className="text-gray-600 cursor-pointer hover:text-black transition-colors">Auto-run</label>
                <button
                  id="autorun"
                  role="switch"
                  aria-checked={autoRun}
                  onClick={() => setAutoRun(!autoRun)}
                  className={`${
                    autoRun ? 'bg-sky-500' : 'bg-gray-300'
                  } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:ring-offset-white`}
                >
                  <span
                    className={`${
                      autoRun ? 'translate-x-6' : 'translate-x-1'
                    } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                  />
                </button>
              </div>
              <button
                onClick={() => runCode(html, css, js)}
                disabled={autoRun}
                className="flex items-center gap-2 px-3 py-1.5 bg-sky-600 text-white rounded-md text-sm font-semibold hover:bg-sky-500 transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Run
              </button>
          </div>
      </header>
      <main ref={mainContainerRef} className="flex flex-col md:flex-row flex-grow overflow-hidden relative">
        <div ref={editorPaneRef} className="flex flex-col w-full md:w-1/2 h-1/2 md:h-full overflow-hidden" style={{ minWidth: '15%', minHeight: '15%' }}>
          <EditorPanel
            html={html}
            setHtml={setHtml}
            css={css}
            setCss={setCss}
            js={js}
            setJs={setJs}
          />
        </div>
        <div
            onMouseDown={handleMouseDown}
            className="flex-shrink-0 w-full md:w-2 h-2 md:h-full bg-gray-300 hover:bg-sky-500 transition-colors cursor-row-resize md:cursor-col-resize"
        />
        <div className="flex flex-col flex-1 h-1/2 md:h-full overflow-hidden">
          <PreviewPanel 
            srcDoc={srcDoc} 
          />
        </div>
        <Chatbot />
      </main>
    </div>
  );
};

export default App;