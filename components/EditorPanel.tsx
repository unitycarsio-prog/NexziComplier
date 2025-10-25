import React, { useState, useEffect, useRef } from 'react';
import { EditorType } from '../types';

declare var CodeMirror: any;

interface EditorPanelProps {
  html: string;
  setHtml: (value: string) => void;
  css: string;
  setCss: (value: string) => void;
  js: string;
  setJs: (value: string) => void;
}

const CodeEditor: React.FC<{
  value: string;
  onChange: (value: string) => void;
  language: EditorType;
}> = ({ value, onChange, language }) => {
  const editorHostRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<any>(null);

  const languageMap = {
    [EditorType.HTML]: { name: 'xml', htmlMode: true },
    [EditorType.CSS]: 'css',
    [EditorType.JS]: 'javascript',
  };

  useEffect(() => {
    if (editorHostRef.current && !editorInstanceRef.current) {
      const editor = CodeMirror(editorHostRef.current, {
        value: value,
        lineNumbers: true,
        theme: 'neat',
        autoCloseBrackets: true,
        mode: languageMap[language],
        lineWrapping: true,
        extraKeys: { 'Ctrl-Space': 'autocomplete' },
      });

      editor.on('change', (instance: any) => {
        const currentValue = instance.getValue();
        if (currentValue !== value) {
          onChange(currentValue);
        }
      });
      
      // Show hints on typing
      editor.on('inputRead', (instance: any, change: any) => {
         if (change.text[0] && /[\w]/.test(change.text[0])) {
            instance.showHint({ completeSingle: false });
         }
      });

      editorInstanceRef.current = editor;
    }
     // Cleanup on unmount
    return () => {
        if (editorInstanceRef.current) {
            // This is a bit of a hack to ensure the editor DOM is removed by CodeMirror itself
            // to prevent memory leaks in some React versions.
            editorInstanceRef.current.toTextArea();
            editorInstanceRef.current = null;
        }
    };
  }, []);

  useEffect(() => {
    if (editorInstanceRef.current && editorInstanceRef.current.getValue() !== value) {
      const cursorPosition = editorInstanceRef.current.getCursor();
      editorInstanceRef.current.setValue(value);
      editorInstanceRef.current.setCursor(cursorPosition);
    }
  }, [value]);

  return <div ref={editorHostRef} className="h-full w-full" />;
};

const EditorTab: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
      isActive
        ? 'border-sky-500 text-sky-600 bg-white'
        : 'border-transparent text-gray-500 hover:bg-gray-200 hover:text-gray-800'
    }`}
  >
    {icon}
    {label}
  </button>
);

const EditorPanel: React.FC<EditorPanelProps> = ({
  html,
  setHtml,
  css,
  setCss,
  js,
  setJs,
}) => {
  const [activeTab, setActiveTab] = useState<EditorType>(EditorType.HTML);

  const HtmlIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    </svg>
  );

  const CssIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    </svg>
  );
  
  const JsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
    </svg>
  );

  return (
    <div className="flex flex-col flex-1 h-full bg-white">
      <header className="flex-shrink-0 bg-gray-100 border-b border-gray-200 flex items-center justify-between select-none pr-2">
        <div className="flex">
            <EditorTab
                label={EditorType.HTML}
                icon={<HtmlIcon />}
                isActive={activeTab === EditorType.HTML}
                onClick={() => setActiveTab(EditorType.HTML)}
            />
            <EditorTab
                label={EditorType.CSS}
                icon={<CssIcon />}
                isActive={activeTab === EditorType.CSS}
                onClick={() => setActiveTab(EditorType.CSS)}
            />
            <EditorTab
                label={EditorType.JS}
                icon={<JsIcon />}
                isActive={activeTab === EditorType.JS}
                onClick={() => setActiveTab(EditorType.JS)}
            />
        </div>
      </header>
      <div className="flex-grow overflow-auto relative">
        <div style={{ display: activeTab === EditorType.HTML ? 'block' : 'none', height: '100%' }}>
            <CodeEditor value={html} onChange={setHtml} language={EditorType.HTML} />
        </div>
        <div style={{ display: activeTab === EditorType.CSS ? 'block' : 'none', height: '100%' }}>
            <CodeEditor value={css} onChange={setCss} language={EditorType.CSS} />
        </div>
        <div style={{ display: activeTab === EditorType.JS ? 'block' : 'none', height: '100%' }}>
            <CodeEditor value={js} onChange={setJs} language={EditorType.JS} />
        </div>
      </div>
    </div>
  );
};

export default EditorPanel;