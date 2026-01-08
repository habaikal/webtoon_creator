import React from 'react';

const Loader: React.FC<{ text?: string }> = ({ text = "생성 중..." }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 text-center">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        className="text-cyan-400"
      >
        <circle cx="12" cy="3" r="0" fill="currentColor">
          <animate
            id="svg_0"
            attributeName="r"
            begin="0;svg_6.end-0.25s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="16.5" cy="5.44" r="0" fill="currentColor">
          <animate
            id="svg_2"
            attributeName="r"
            begin="svg_0.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="19.06" cy="9.94" r="0" fill="currentColor">
          <animate
            id="svg_3"
            attributeName="r"
            begin="svg_2.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="19.06" cy="15.06" r="0" fill="currentColor">
          <animate
            id="svg_4"
            attributeName="r"

            begin="svg_3.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="16.5" cy="19.56" r="0" fill="currentColor">
          <animate
            id="svg_5"
            attributeName="r"

            begin="svg_4.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="12" cy="21" r="0" fill="currentColor">
          <animate
            id="svg_6"
            attributeName="r"
            begin="svg_5.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="7.5" cy="19.56" r="0" fill="currentColor">
          <animate
            id="svg_7"
            attributeName="r"
            begin="svg_6.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="4.94" cy="15.06" r="0" fill="currentColor">
          <animate
            id="svg_8"
            attributeName="r"
            begin="svg_7.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="4.94" cy="9.94" r="0" fill="currentColor">
          <animate
            id="svg_9"
            attributeName="r"
            begin="svg_8.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
        <circle cx="7.5" cy="5.44" r="0" fill="currentColor">
          <animate
            id="svg_10"
            attributeName="r"
            begin="svg_9.end-0.6s"
            dur="0.75s"
            values="0;3;0"
          />
        </circle>
      </svg>
      <p className="text-slate-300 font-medium">{text}</p>
    </div>
  );
};

export default Loader;
