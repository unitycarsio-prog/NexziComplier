import React from 'react';

interface PreviewPanelProps {
  srcDoc: string;
}

const PreviewPanel: React.FC<PreviewPanelProps> = ({ srcDoc }) => {
  return (
    <div className="flex flex-col h-full bg-white">
      <header className="flex-shrink-0 bg-gray-100 border-b border-gray-200 flex items-center justify-between px-4 py-3 select-none">
        <h2 className="text-sm font-semibold text-gray-700">Live Preview</h2>
      </header>
      <div className="flex-1 relative">
        <iframe
          srcDoc={srcDoc}
          title="Live Preview"
          sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
          frameBorder="0"
          width="100%"
          height="100%"
        />
      </div>
    </div>
  );
};

export default PreviewPanel;